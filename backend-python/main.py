import os
import io
import json
import uuid
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import httpx

app = FastAPI(title="AutoBI Analytics & AI Engine", version="1.0.0")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for uploaded datasets during sessions
DATASET_STORE: Dict[str, pd.DataFrame] = {}
DATASET_META: Dict[str, Dict[str, Any]] = {}


class AnalyzeRequest(BaseModel):
    query: str
    dataset_id: Optional[str] = None
    data_preview: Optional[List[Dict[str, Any]]] = None
    api_key: Optional[str] = None
    provider: Optional[str] = "gemini"
    model: Optional[str] = "gemini-3.8-flash"


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AutoBI Python Engine",
        "datasets_cached": len(DATASET_STORE)
    }


@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """
    Parses CSV, XLSX, or JSON, inspects schema, and caches dataframe for analytical queries.
    """
    filename = file.filename
    ext = os.path.splitext(filename)[1].lower()

    if ext not in [".csv", ".xlsx", ".xls", ".json"]:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Only .csv, .xlsx, .xls, and .json are accepted."
        )

    content = await file.read()

    try:
        if ext == ".csv":
            df = pd.read_csv(io.BytesIO(content))
        elif ext in [".xlsx", ".xls"]:
            df = pd.read_excel(io.BytesIO(content))
        elif ext == ".json":
            json_data = json.loads(content.decode("utf-8"))
            df = pd.DataFrame(json_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")

    dataset_id = f"ds_{uuid.uuid4().hex[:10]}"
    
    # Store clean DataFrame
    DATASET_STORE[dataset_id] = df

    # Prepare schema metadata
    columns_meta = []
    for col in df.columns:
        dtype = str(df[col].dtype)
        sample_vals = df[col].dropna().head(3).tolist()
        columns_meta.append({
            "name": str(col),
            "dtype": dtype,
            "sample": sample_vals
        })

    # Prepare 5 preview records (replacing NaN with None)
    clean_preview = df.head(5).fillna("").to_dict(orient="records")

    meta = {
        "id": dataset_id,
        "fileName": filename,
        "fileType": ext.replace(".", "").upper(),
        "rowCount": len(df),
        "columnCount": len(df.columns),
        "columns": columns_meta,
        "preview": clean_preview
    }
    DATASET_META[dataset_id] = meta

    return meta


async def call_gemini_api(api_key: str, model: str, prompt: str) -> str:
    """
    Direct Gemini REST API caller using the user's provided API key.
    """
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json"
        }
    }

    async with httpx.AsyncClient(timeout=35.0) as client:
        response = await client.post(url, json=payload)
        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Gemini API Error: {response.text}"
            )
        data = response.json()
        try:
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError):
            raise HTTPException(status_code=500, detail="Malformed response from Gemini API.")


def smart_pandas_fallback(df: pd.DataFrame, query: str) -> Dict[str, Any]:
    """
    Local intelligent Pandas aggregation engine used if no API key is provided or for fallback.
    Identifies relevant columns, aggregates data, and selects appropriate chart type.
    """
    query_lower = query.lower()
    cols = df.columns.tolist()

    # Find string/categorical and numeric columns
    numeric_cols = [c for c in cols if pd.api.types.is_numeric_dtype(df[c])]
    categorical_cols = [c for c in cols if c not in numeric_cols]

    # Detect user preferences in query
    chart_type = "bar"
    if any(k in query_lower for k in ["trend", "month", "time", "date", "over time", "history", "growth"]):
        chart_type = "line"
    elif any(k in query_lower for k in ["proportion", "share", "percentage", "breakdown", "pie", "ratio"]):
        chart_type = "pie"
    elif any(k in query_lower for k in ["cumulative", "area", "volume"]):
        chart_type = "area"

    # Select best X and Y columns
    x_col = categorical_cols[0] if categorical_cols else cols[0]
    y_col = numeric_cols[0] if numeric_cols else cols[min(1, len(cols) - 1)]

    # Check if query matches specific column names
    for c in categorical_cols:
        if c.lower() in query_lower:
            x_col = c
            break
    for n in numeric_cols:
        if n.lower() in query_lower:
            y_col = n
            break

    # Filter & aggregate only the chosen columns to prevent overhead
    filtered_df = df[[x_col, y_col]].dropna()

    if pd.api.types.is_numeric_dtype(filtered_df[y_col]):
        grouped = filtered_df.groupby(x_col)[y_col].sum().reset_index()
        grouped = grouped.sort_values(by=y_col, ascending=False).head(12)
    else:
        grouped = filtered_df.head(12)

    data_points = grouped.rename(columns={x_col: "name", y_col: "value"}).to_dict(orient="records")

    total_val = sum(item["value"] for item in data_points if isinstance(item.get("value"), (int, float)))
    avg_val = round(total_val / len(data_points), 2) if data_points else 0
    max_val = max((item["value"] for item in data_points if isinstance(item.get("value"), (int, float))), default=0)
    top_name = data_points[0]["name"] if data_points else "N/A"

    return {
        "title": f"{y_col} by {x_col}",
        "type": chart_type,
        "xKey": "name",
        "yKey": "value",
        "data": data_points,
        "chatSummary": (
            f"Top {x_col} is {top_name} ({max_val:,.2f}) out of {len(data_points)} groups.\n"
            f"Total {y_col} reaches {total_val:,.2f} with an average of {avg_val:,.2f}."
        ),
        "narrative": (
            f"Analyzed {x_col} against {y_col}. "
            f"The top group generated a peak of {max_val:,.2f}, with an overall average of {avg_val:,.2f} "
            f"across {len(data_points)} segmented groups."
        ),
        "metrics": [
            {"label": f"Total {y_col}", "value": f"{total_val:,.2f}"},
            {"label": "Average", "value": f"{avg_val:,.2f}"},
            {"label": "Top Performer", "value": f"{max_val:,.2f}"}
        ]
    }


@app.post("/api/analyze")
async def analyze_data(req: AnalyzeRequest):
    """
    Core AI reasoning endpoint:
    1. Selects dataset (from cache or preview).
    2. Identifies relevant columns using query semantics to minimize token latency.
    3. Prompts Gemini 3.8 Flash / Gemini 4 to synthesize Tableau-grade chart specs and insights.
    """
    df = None
    if req.dataset_id and req.dataset_id in DATASET_STORE:
        df = DATASET_STORE[req.dataset_id]
    elif req.data_preview:
        df = pd.DataFrame(req.data_preview)
    else:
        # Check any cached dataset
        if DATASET_STORE:
            first_key = next(iter(DATASET_STORE))
            df = DATASET_STORE[first_key]

    if df is None or df.empty:
        raise HTTPException(
            status_code=400,
            detail="No active dataset found. Please upload a dataset or provide data_preview."
        )

    # Smart column filtering: inspect column list
    available_columns = df.columns.tolist()

    # If no API key provided, execute local pandas data intelligence
    if not req.api_key or len(req.api_key.strip()) < 10:
        chart_result = smart_pandas_fallback(df, req.query)
        return {
            "query": req.query,
            "chartData": chart_result,
            "explanation": f"Processed query using AutoBI's Smart Filter on {len(df)} records. Set your Gemini API key in Settings for advanced multi-hop reasoning."
        }

    # Format a compact schema preview for the LLM
    columns_summary = []
    for c in available_columns:
        samples = df[c].dropna().head(2).tolist()
        columns_summary.append(f"- '{c}' ({df[c].dtype}): samples {samples}")

    schema_text = "\n".join(columns_summary)
    preview_records = df.head(15).fillna("").to_dict(orient="records")

    prompt = f"""
You are AutoBI, an expert Business Intelligence and Data Analyst engine similar to Tableau and Power BI.
The user uploaded a dataset and asked an analytical query: "{req.query}".

Dataset Columns Available:
{schema_text}

Sample Data Records (first 15 rows):
{json.dumps(preview_records, default=str)}

INSTRUCTIONS:
1. FILTER COLUMNS: Identify ONLY the 1-3 columns strictly needed to address the user's question (e.g. category dimension and numeric metric). Do NOT output unnecessary columns.
2. SELECT BEST CHART TYPE: Decide whether "bar", "line", "pie", "area", or "histogram" is best suited for "{req.query}".
   - Use "line" for dates/trends/chronological progression.
   - Use "bar" for categorical comparisons (e.g., sales per product, region, department).
   - Use "pie" for proportional shares (percentages or parts of a whole, <= 7 slices).
   - Use "area" for cumulative volume.
3. OUTPUT FORMAT: Return STRICT JSON matching this schema:
{{
  "title": "Clean, descriptive chart title",
  "type": "bar | line | pie | area",
  "xKey": "name",
  "yKey": "value",
  "data": [
    {{"name": "Label 1", "value": 1234}},
    {{"name": "Label 2", "value": 5678}}
  ],
  "chatSummary": "A concise 2-line direct answer to the user's question with key numbers, distinct from the detailed narrative below.",
  "narrative": "A verbose, thorough analytical overview addressing the user's specific question (e.g., how, what, where) based on the available data. It must explain key patterns or facts deeply and conclude with 1-2 actionable suggestions, ensuring a high-quality written response even if a chart cannot fully capture the answer.",
  "metrics": [
    {{"label": "Metric Name", "value": "Formatted Value"}}
  ]
}}
Ensure the response is valid JSON only.
"""

    requested_model = req.model.strip() if req.model else "gemini-3.8-flash"
    legacy_or_invalid = {"gemini-3.6-flash", "gemini-3.7-flash", "gemini-1.5-flash", "gemini-1.5-pro"}
    default_fallbacks = ["gemini-3.8-flash", "gemini-4-hydrogen", "gemini-3.5-flash-lite"]

    if requested_model in legacy_or_invalid or "2.0" in requested_model or "2.5" in requested_model:
        candidate_models = default_fallbacks
    else:
        candidate_models = [requested_model] + [m for m in default_fallbacks if m != requested_model]

    last_error = None
    parsed_chart = None
    successful_model = None

    for model_candidate in candidate_models:
        try:
            llm_response_text = await call_gemini_api(req.api_key.strip(), model_candidate, prompt)
            
            clean_json_str = llm_response_text.strip()
            if clean_json_str.startswith("```"):
                lines = clean_json_str.split("\n")
                clean_json_str = "\n".join(lines[1:-1])

            parsed_chart = json.loads(clean_json_str)
            successful_model = model_candidate
            break
        except Exception as e:
            last_error = e
            continue

    if parsed_chart and successful_model:
        return {
            "query": req.query,
            "chartData": parsed_chart,
            "explanation": f"Synthesized with {successful_model} using dynamic column filtering."
        }
    else:
        fallback_chart = smart_pandas_fallback(df, req.query)
        return {
            "query": req.query,
            "chartData": fallback_chart,
            "explanation": f"LLM note ({str(last_error)}). Rendered via AutoBI Smart Filter fallback."
        }


#to run the server execute ->   uvicorn main:app --host 0.0.0.0