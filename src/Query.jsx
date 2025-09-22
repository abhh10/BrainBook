import { useState } from "react";

export default function Query() {
  const [question, setQuestion] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!question.trim()) {
      setStatus("Please enter a question");
      return;
    }
    setStatus("Searching...");
    try {
      const res = await fetch("http://localhost:5001/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }

      const data = await res.json();
      setStatus(`Found ${data.results.length} results.`);
      setResults(data.results);
    } catch (err) {
      setStatus(`Query failed: ${err.message}`);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto rounded bg-white shadow">
      <h2 className="text-xl font-bold mb-4">Ask a Question</h2>
      <form onSubmit={handleQuery}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Enter your question here"
          className="w-full p-2 border rounded mb-3"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Search
        </button>
      </form>
      {status && <p className="mt-4 text-sm text-center">{status}</p>}
      <div className="mt-4 space-y-4 max-h-96 overflow-y-auto">
        {results.map(({ id, chunk, score }, idx) => (
          <div key={id || idx} className="p-3 border rounded bg-gray-50">
            <div className="text-sm font-semibold">Relevance: {score.toFixed(3)}</div>
            <div className="text-sm">{chunk}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
