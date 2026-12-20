
// ==========================================
// INSIGHTSTREAM - AI BUSINESS INTELLIGENCE
// Frontend JavaScript
// ==========================================

// Global variables
let dataset = [];
let columns = [];
let queries = 0;
let chart = null;
let queryHistory = [];

const $ = id => document.getElementById(id);


// ==========================================
// CHAT MESSAGE DISPLAY
// ==========================================

function message(text, type = "user") {
  const div = document.createElement("div");

  div.style.cssText = `
    padding:12px;
    margin:10px 0;
    border-radius:8px;
    background:${type === "user" ? "#f0eeff" : "#f5f6fa"};
    font-size:13px;
    line-height:1.6;
    white-space:pre-wrap;
    overflow-wrap:anywhere;
  `;

  div.textContent = text;

  $("chatBody").appendChild(div);

  $("chatBody").scrollTop =
    $("chatBody").scrollHeight;

}


// ==========================================
// DISPLAY RESULTS TABLE
// ==========================================

function showTable(rows) {

  if (!rows || !rows.length) {
    $("resultsContent").textContent =
      "No records found.";

    clearChart();
    return;
  }

  const table = document.createElement("table");

  table.className = "result-table";

  const keys = Object.keys(rows[0]);

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  keys.forEach(key => {

    const th = document.createElement("th");

    th.textContent = key;

    headerRow.appendChild(th);

  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  rows.slice(0, 100).forEach(row => {

    const tr = document.createElement("tr");

    keys.forEach(key => {

      const td = document.createElement("td");

      td.textContent = row[key] ?? "";

      tr.appendChild(td);

    });

    tbody.appendChild(tr);

  });

  table.appendChild(tbody);

  $("resultsContent").replaceChildren(table);

}


// ==========================================
// CLEAR PREVIOUS CHART
// ==========================================

function clearChart() {

  if (chart) {

    chart.destroy();

    chart = null;

  }

}


// ==========================================
// DISPLAY CHART
// ==========================================

function showChart(rows, labelKey, valueKey, title) {

  if (!rows || !rows.length) return;

  clearChart();

  const canvas = $("resultChart");

  chart = new Chart(canvas, {

    type: "bar",

    data: {

      labels: rows.map(row => row[labelKey]),

      datasets: [{

        label: valueKey,

        data: rows.map(row =>
          Number(row[valueKey]) || 0
        ),

        borderRadius: 6

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      plugins: {

        title: {

          display: true,

          text: title

        },

        legend: {

          display: false

        }

      }

    }

  });

}


// ==========================================
// AUTOMATIC CHART GENERATION
// ==========================================

function createChartIfPossible(rows, question) {

  if (!rows || rows.length < 2) {

    clearChart();
    return;

  }

  const keys = Object.keys(rows[0]);

  if (keys.length < 2) {

    clearChart();
    return;

  }

  const wantsChart =
    /chart|graph|plot|visual|breakdown|by category|by region|top|compare/i.test(question);

  const hasGrouping =
    /\bGROUP\s+BY\b/i.test(
      window.lastGeneratedSQL || ""
    );

  if (!wantsChart && !hasGrouping) {

    clearChart();
    return;

  }

  const labelKey = keys[0];

  const valueKey = keys.find(key =>

    rows.some(row =>

      typeof row[key] === "number" &&
      Number.isFinite(row[key])

    )

  );

  if (!valueKey) {

    clearChart();
    return;

  }

  showChart(

    rows.slice(0, 20),

    labelKey,

    valueKey,

    question

  );

}


// ==========================================
// DISPLAY DATASET SCHEMA
// ==========================================

function showSchema() {

  const list = document.createElement("div");

  list.className = "schema-list";

  columns.forEach(col => {

    const item = document.createElement("div");

    item.className = "schema-item";

    const name = document.createElement("b");

    name.textContent = col;

    const type = document.createElement("span");

    const sampleValue = dataset.find(
      row => row[col] !== null && row[col] !== undefined
    )?.[col];

    type.textContent =
      sampleValue === undefined
        ? "Unknown"
        : typeof sampleValue;

    item.append(name, type);

    list.appendChild(item);

  });

  $("schemaContent").replaceChildren(list);

}


// ==========================================
// CSV FILE UPLOAD
// ==========================================

$("csvFile").addEventListener("change", event => {

  const file = event.target.files[0];

  if (!file) return;

  if (!file.name.toLowerCase().endsWith(".csv")) {

    alert("Please upload a valid CSV file.");

    event.target.value = "";
    return;

  }

  $("fileStatus").textContent = "Loading dataset...";

  Papa.parse(file, {

    header: true,

    skipEmptyLines: true,

    dynamicTyping: true,

    complete: result => {

      const newDataset = result.data;

      const newColumns = result.meta.fields || [];

      if (
        !newColumns.length ||
        !newDataset.length ||
        result.errors.length
      ) {

        $("fileStatus").textContent = "CSV loading failed.";

        alert(
          result.errors[0]?.message ||
          "CSV file is empty or invalid."
        );

        return;

      }

      // Load dataset
      dataset = newDataset;

      columns = newColumns;

      // Reset AlaSQL table
      alasql("DROP TABLE IF EXISTS dataset");

      alasql("CREATE TABLE dataset");

      alasql.tables.dataset.data = dataset;

      // Reset statistics
      queries = 0;

      queryHistory = [];

      window.lastGeneratedSQL = "";

      $("queryCount").textContent = "0";

      $("datasetName").textContent = file.name;

      $("rowCount").textContent =
        dataset.length.toLocaleString();

      $("columnCount").textContent =
        columns.length;

      $("fileStatus").textContent =
        file.name;

      // Update dashboard
      showSchema();

      showTable(dataset.slice(0, 10));

      clearChart();

      message(

        `Dataset loaded successfully!\n${dataset.length} rows and ${columns.length} columns are ready for analysis.`,

        "ai"

      );

    },

    error: error => {

      $("fileStatus").textContent = "CSV error.";

      alert("CSV Error: " + error.message);

    }

  });

});


// ==========================================
// BASIC SQL VALIDATION
// ==========================================

function isSafeSQL(sql) {

  if (typeof sql !== "string") return false;

  const query = sql.trim();

  if (!/^SELECT\b/i.test(query)) return false;

  if (!/\bFROM\s+dataset\b/i.test(query)) return false;

  const blocked =
    /;|--|\/\*|\*\/|\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|EXEC|EXECUTE|INTO|UNION|JOIN)\b/i;

  if (blocked.test(query)) return false;

  return true;

}


// ==========================================
// MAIN AI QUERY FUNCTION
// NETLIFY FUNCTION CONNECTION
// ==========================================

async function runQuery(question) {

  if (!dataset.length) {

    message(
      "Please upload a CSV dataset first.",
      "ai"
    );

    return;

  }

  const submitButton =
    $("queryForm").querySelector("button");

  submitButton.disabled = true;

  submitButton.textContent = "...";

  message(
    "Analyzing your question with Gemini AI...",
    "ai"
  );

  try {

    // Send request to Netlify Function
    const response = await fetch(
      "/.netlify/functions/ask",
      {

        method: "POST",

        headers: {

          "Content-Type": "application/json"

        },

        body: JSON.stringify({

          question: question,

          columns: columns,

          sampleRows: dataset.slice(0, 8)

        })

      }

    );


    // Read backend response
    const data = await response.json();

    if (!response.ok) {

      throw new Error(
        data.error || "AI request failed."
      );

    }


    const sql = data.sql?.trim();


    // Validate generated SQL
    if (!isSafeSQL(sql)) {

      throw new Error(
        "AI generated an invalid SQL query. Please try again."
      );

    }


    // Execute query using AlaSQL
    const result = alasql(sql);

    if (!Array.isArray(result)) {

      throw new Error(
        "Unexpected query result."
      );

    }


    // Update statistics
    queries++;

    $("queryCount").textContent = queries;


    // Save query history
    queryHistory.push({

      question: question,

      sql: sql,

      explanation: data.explanation

    });


    // Store SQL for chart detection
    window.lastGeneratedSQL = sql;


    // Display results
    showTable(result);


    // Generate chart if suitable
    createChartIfPossible(
      result,
      question
    );


    // Display AI explanation
    message(

      (data.explanation ||
        "Analysis completed successfully.") +

      "\n\nSQL Query: " + sql,

      "ai"

    );

  }

  catch (error) {

    console.error(
      "Query error:",
      error
    );

    message(

      "Sorry, I couldn't process your question.\n" +
      error.message,

      "ai"

    );

  }

  finally {

    submitButton.disabled = false;

    submitButton.textContent = "↑";

  }

}


// ==========================================
// CHAT FORM SUBMISSION
// ==========================================

$("queryForm").addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const question =
      $("questionInput").value.trim();

    if (!question) return;

    message(question, "user");

    $("questionInput").value = "";

    runQuery(question);

  }

);


// ==========================================
// SUGGESTED QUESTIONS
// ==========================================

document.querySelectorAll(".suggestion")
  .forEach(button => {

    button.addEventListener("click", () => {

      const question =
        button.textContent.trim();

      message(question, "user");

      runQuery(question);

    });

  });


// ==========================================
// QUERY HISTORY
// ==========================================

$("historyBtn").addEventListener("click", () => {

  if (!queryHistory.length) {

    message(
      "No queries have been run yet.",
      "ai"
    );

    return;

  }

  const history = queryHistory

    .map((item, index) =>

      `${index + 1}. ${item.question}\n` +
      `Explanation: ${item.explanation || "N/A"}\n` +
      `SQL: ${item.sql}`

    )

    .join("\n\n");

  message(

    "QUERY HISTORY\n\n" + history,

    "ai"

  );

});


// ==========================================
// INITIALIZATION
// ==========================================

console.log(
  "InsightStream AI is ready!"
);
