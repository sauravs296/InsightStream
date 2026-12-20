# InsightStream – AI-Powered Business Intelligence Dashboard

InsightStream is an AI-powered business intelligence dashboard that allows users to upload CSV datasets and analyze their data using natural-language questions. It uses Google Gemini AI to generate SQL queries automatically and displays the results in interactive tables and charts.

The goal of InsightStream is to make data analysis easier, faster, and accessible without requiring users to write SQL queries manually.

## 🌐 Live Website

[https://insightstream-490u.netlify.app](https://insightstream-490u.netlify.app)

## ✨ Features

- **CSV Upload:** Upload and analyze custom CSV datasets.
- **AI-Powered Analysis:** Ask questions about your data using natural language.
- **Automatic SQL Generation:** Gemini AI converts questions into SQL queries.
- **SQL Execution:** AlaSQL executes generated queries on the uploaded dataset.
- **Interactive Results:** View query results in organized tables.
- **Data Visualization:** Generate charts to understand trends and comparisons.
- **Query History:** Review previously executed questions and SQL queries.
- **Dataset Overview:** View dataset information, columns, and basic statistics.
- **Responsive Design:** Access the dashboard on different screen sizes.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Dashboard structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Google Gemini API | AI-powered SQL generation |
| AlaSQL | SQL query execution |
| PapaParse | CSV file parsing |
| Chart.js | Data visualization |
| Netlify Functions | Serverless backend |
| Netlify | Hosting and deployment |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
InsightStream/
├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── sample_data.csv
├── netlify/
│   └── functions/
│       └── ask.mjs
├── api/
│   └── ask.mjs
├── netlify.toml
└── README.md
```

## ⚙️ How It Works

1. The user uploads a CSV file.
2. PapaParse reads and processes the CSV data.
3. The dataset is loaded into AlaSQL.
4. The user asks a question in natural language.
5. The frontend sends the question and dataset information to a Netlify Function.
6. Google Gemini AI generates an SQL SELECT query.
7. AlaSQL executes the generated query.
8. InsightStream displays the results in a table and generates a chart when appropriate.

## 💡 Example Questions

- Which region generated the highest total sales?
- Calculate total sales and total profit.
- Show the top 3 products by sales.
- Compare sales across different categories.
- Display region-wise sales in a chart.

## 🌐 Deployment

The project is deployed using Netlify.

1. Push the project to GitHub.
2. Connect the GitHub repository to Netlify.
3. Configure the publish directory as `public`.
4. Configure the Netlify Functions directory as `netlify/functions`.
5. Configure the required environment variables in Netlify.
6. Deploy the project.

## 🎯 Project Objective

InsightStream demonstrates how AI can simplify business data analysis by combining natural-language processing, automatic SQL generation, and data visualization in a single dashboard.