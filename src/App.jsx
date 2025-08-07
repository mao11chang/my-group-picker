import React, { useState } from 'react';
import * as XLSX from 'xlsx';

export default function App() {
  const [names, setNames] = useState('');
  const [groupCount, setGroupCount] = useState(2);
  const [groups, setGroups] = useState([]);

  const handleFileUpload = (e) => {
    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      setNames(event.target.result);
    };
    if (e.target.files.length > 0) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
    }
  };

  const shuffleArray = (array) => {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const generateGroups = () => {
    const nameList = names.split(/\r?\n/).filter((name) => name.trim() !== '');
    const shuffled = shuffleArray(nameList);
    const newGroups = Array.from({ length: groupCount }, () => []);
    shuffled.forEach((name, index) => {
      newGroups[index % groupCount].push(name);
    });
    setGroups(newGroups);
  };

  const exportToExcel = async () => {
    if (!groups || groups.length === 0 || groups.every(group => group.length === 0)) {
      alert("請先分組後再匯出");
      return;
    }

    const { saveAs } = await import('file-saver');

    const wb = XLSX.utils.book_new();
    const date = new Date().toLocaleString();

    const header = [`分組結果（匯出時間：${date}）`];
    const maxLength = Math.max(...groups.map(g => g.length));

    const table = [header];
    const titles = groups.map((_, index) => `第 ${index + 1} 組`);
    table.push(titles);

    for (let i = 0; i < maxLength; i++) {
      const row = groups.map((group) => group[i] || '');
      table.push(row);
    }

    const ws = XLSX.utils.aoa_to_sheet(table);
    XLSX.utils.book_append_sheet(wb, ws, '分組結果');

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });

    function s2ab(s) {
      const buf = new ArrayBuffer(s.length);
      const view = new Uint8Array(buf);
      for (let i = 0; i < s.length; i++) view[i] = s.charCodeAt(i) & 0xff;
      return buf;
    }

    const blob = new Blob([s2ab(wbout)], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, `分組結果_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">分組抽籤器</h1>

      <label className="block mb-2 font-semibold">輸入參與者名單：</label>
      <textarea
        value={names}
        onChange={(e) => setNames(e.target.value)}
        placeholder="請每行輸入一個名字"
        className="w-full h-40 p-2 border border-gray-300 rounded mb-4"
      ></textarea>

      <label className="block mb-2 font-semibold">或匯入 .txt 檔：</label>
      <input
        type="file"
        accept=".txt"
        onChange={handleFileUpload}
        className="mb-4 block px-3 py-2 bg-purple-500 text-white rounded cursor-pointer"
      />

      <label className="block mb-2 font-semibold">輸入分組數：</label>
      <input
        type="number"
        min="1"
        value={groupCount}
        onChange={(e) => setGroupCount(Number(e.target.value))}
        className="mb-4 border p-2 rounded w-full"
      />

      <button onClick={generateGroups} className="bg-blue-500 text-white px-4 py-2 rounded mr-2">
        開始分組
      </button>
      <button onClick={exportToExcel} className="bg-green-500 text-white px-4 py-2 rounded">
        匯出 Excel
      </button>

      <div className="mt-6">
        {groups.map((group, index) => (
          <div
            key={index}
            className="p-4 mb-4 rounded shadow"
            style={{ backgroundColor: `hsl(${(index * 75) % 360}, 70%, 90%)` }}
          >
            <h2 className="font-bold mb-2">第 {index + 1} 組</h2>
            <ul className="list-disc list-inside">
              {group.map((name, idx) => (
                <li key={idx}>{name}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
