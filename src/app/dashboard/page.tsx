"use client";
import React from "react";

export default function TheneoAccurate() {
  return (
    <div className="flex flex-col h-screen w-full bg-[#f4f7f9] text-[#111827] font-sans">
      {/* Header - Ajustado para altura e bordas precisas */}
      <header className="h-[52px] border-b border-[#e5e7eb] bg-white flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button className="text-gray-400 hover:text-black">←</button>
          <span className="font-semibold text-sm">Theneo Petstore</span>
        </div>
        <div className="flex items-center gap-5 text-[13px] text-[#6b7280]">
          {[
            "Start Assistant",
            "History",
            "Insights",
            "Settings",
            "Preview",
          ].map((item) => (
            <button key={item} className="hover:text-black">
              {item}
            </button>
          ))}
          <button className="bg-[#2563eb] text-white px-3 py-1 rounded-[4px] font-medium text-[13px]">
            Publish
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Fundo branco puro como no original */}
        <aside className="w-[260px] border-r border-[#e5e7eb] bg-white p-4">
          <div className="flex justify-between text-[11px] font-bold text-[#9ca3af] mb-4">
            <span>SECTIONS</span>
            <span>ENDPOINTS</span>
            <span>+</span>
          </div>
          <div className="bg-[#f3f4f6] rounded px-3 py-1.5 mb-6 text-[13px] text-[#9ca3af] flex items-center">
            <span>🔍</span>{" "}
            <input
              placeholder="Search"
              className="ml-2 bg-transparent outline-none text-[#111827]"
            />
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-[12px] font-bold text-[#111827] mb-2">
                Swagger Petstore
              </h3>
              <ul className="space-y-2 text-[13px] font-medium">
                <li className="text-[#10b981]">
                  <span className="font-bold">POST</span>{" "}
                  <span className="text-[#374151]">
                    Add a new pet to the...
                  </span>
                </li>
                <li className="text-[#3b82f6]">
                  <span className="font-bold">GET</span>{" "}
                  <span className="text-[#374151]">Find Pets by status</span>
                </li>
                <li className="text-[#ef4444]">
                  <span className="font-bold">DELETE</span>{" "}
                  <span className="text-[#374151]">
                    Delete purchase order...
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Área Central - O fundo precisa ser branco para contrastar com o cinza geral */}
        <main className="flex-1 overflow-y-auto bg-white p-8">
          <h1 className="text-[24px] font-semibold mb-1">Finds Pets by tags</h1>
          <p className="text-[14px] text-[#9ca3af] mb-8">
            Add a description...
          </p>

          <h2 className="text-[15px] font-semibold mb-4">Request</h2>
          <div className="flex gap-6 border-b border-[#e5e7eb] mb-6">
            <button className="pb-2 text-[14px] border-b-2 border-[#2563eb] text-[#2563eb] font-medium">
              Code view
            </button>
            <button className="pb-2 text-[14px] text-[#6b7280]">
              Form view
            </button>
          </div>

          {/* Card de Input */}
          <div className="border border-[#e5e7eb] rounded-[6px] p-4 bg-[#f9fafb]">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-[14px] font-bold">source</span>
              <span className="text-red-500">*</span>
            </div>
            <p className="text-[14px] text-[#4b5563] mb-4">
              A token, like the ones returned by Stripe.js. Stripe will
              automatically validate the card.
            </p>
          </div>
        </main>

        {/* Painel de Código - Escuro Profundo */}
        <section className="w-[440px] bg-[#0f172a] text-[#d1d5db] p-5 text-[12px] font-mono leading-relaxed">
          <div className="flex justify-between items-center mb-4 text-[#94a3b8]">
            <span>POST /store/order/{"{orderId}"}</span>
            <span>cURL ▾</span>
          </div>
          <pre className="text-[#60a5fa]">
            {`curl --request POST \\
  --url 'https://petstore.com/v2/store/order' \\
  --header 'Content-Type: application/json' \\
  --data '{
    "id": "price_1Kn0...",
    "object": "price",
    "active": true
  }'`}
          </pre>
        </section>
      </div>
    </div>
  );
}
