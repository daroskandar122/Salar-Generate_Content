/**
 * Salar-Content-Genreator - Clean Outline Application Logic
 */

let currentData = null;
let historyItems = [];

document.addEventListener('DOMContentLoaded', () => {
  initFormHandler();
  loadHistory();
});

function initFormHandler() {
  const form = document.getElementById('outlineForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const topic = document.getElementById('topic').value.trim();
    const subject = document.getElementById('subject').value.trim() || 'General Academic';
    const docType = document.getElementById('docType').value;
    const pointCount = parseInt(document.getElementById('pointCount').value);

    if (!topic) {
      showToast('⚠️ تکایە ناوی بابەتەکەت بنووسە!', 'warning');
      return;
    }

    setLoadingState(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, subject, docType, pointCount })
      });

      const res = await response.json();
      setLoadingState(false);

      if (!response.ok || !res.success) {
        showToast(`❌ کێشەیەک ڕوویدا: ${res.error || 'دروستنەکرا'}`, 'error');
        return;
      }

      currentData = res.data;
      renderOutlineCards();
      loadHistory();
      showToast('🚀 ئاوتڵاینەکان بەسەرکەوتوویی دروستکران!', 'success');

      const resultBox = document.getElementById('resultBox');
      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      setLoadingState(false);
      showToast('❌ کێشەی پەیوەندی لەگەڵ سێرڤەر.', 'error');
    }
  });
}

function setLoadingState(isLoading) {
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  const btnSpinner = document.getElementById('btnSpinner');

  if (isLoading) {
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
    btnSpinner.classList.remove('hidden');
    btnText.innerText = 'دروستکردنی ئاوتڵاین...';
  } else {
    submitBtn.disabled = false;
    submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
    btnSpinner.classList.add('hidden');
    btnText.innerText = '🚀 Generate Custom Outline';
  }
}

function renderOutlineCards() {
  if (!currentData || !currentData.items) return;

  const container = document.getElementById('outputContainer');
  const projectTitleDisplay = document.getElementById('projectTitleDisplay');
  const projectMetaDisplay = document.getElementById('projectMetaDisplay');

  if (projectTitleDisplay) {
    projectTitleDisplay.innerText = `Generated Outline Cards: ${currentData.topic}`;
  }
  if (projectMetaDisplay) {
    projectMetaDisplay.innerText = `Type: ${currentData.docType} • Subject: ${currentData.subject} • ${currentData.items.length} Points`;
  }

  container.innerHTML = '';

  currentData.items.forEach((item, index) => {
    const pointNum = index + 1;
    const card = document.createElement('div');
    card.className = 'bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 p-4 rounded-2xl flex items-center justify-between gap-4 transition-all group';

    card.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="flex-shrink-0 w-7 h-7 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-lg flex items-center justify-center font-bold text-xs">
          ${pointNum}
        </span>
        <p class="text-sm text-slate-200 font-medium" id="point-text-${pointNum}">
          ${item.title}
        </p>
      </div>
      <button onclick="copySinglePoint(${pointNum})" class="flex-shrink-0 bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 hover:border-indigo-500 transition-all flex items-center gap-1">
        📋 <span>Copy</span>
      </button>
    `;

    container.appendChild(card);
  });
}

function copySinglePoint(id) {
  const el = document.getElementById(`point-text-${id}`);
  if (!el) return;
  const text = el.innerText;
  navigator.clipboard.writeText(text).then(() => {
    showToast(`📋 Point ${id} copied!`, 'success');
  });
}

function copyAllText() {
  if (!currentData || !currentData.items) return;
  let fullText = '';
  currentData.items.forEach((item, idx) => {
    fullText += `${idx + 1}. ${item.title}\n`;
  });

  navigator.clipboard.writeText(fullText).then(() => {
    showToast('📋 هەموو خاڵەکان کۆپیکران!', 'success');
  });
}

async function exportPptx() {
  if (!currentData) return;
  showToast('⏳ دروستکردنی فایلی PowerPoint (.pptx)...', 'info');

  try {
    const res = await fetch('/api/export/pptx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentData)
    });

    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentData.topic || 'Presentation').replace(/[^a-z0-9]/gi, '_')}_outline.pptx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    showToast('🎉 فایلی PowerPoint دابەزێندرا!', 'success');
  } catch (err) {
    console.error(err);
    showToast('❌ داگرتنی فایلی PowerPoint سەرکەوتوو نەبوو.', 'error');
  }
}

async function exportDocx() {
  if (!currentData) return;
  showToast('⏳ دروستکردنی فایلی Word (.docx)...', 'info');

  try {
    const res = await fetch('/api/export/docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentData)
    });

    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentData.topic || 'Report').replace(/[^a-z0-9]/gi, '_')}_outline.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    showToast('📄 فایلی Word دابەزێندرا!', 'success');
  } catch (err) {
    console.error(err);
    showToast('❌ داگرتنی فایلی Word سەرکەوتوو نەبوو.', 'error');
  }
}

// History
async function loadHistory() {
  try {
    const res = await fetch('/api/history');
    const data = await res.json();
    if (data.success) {
      historyItems = data.history || [];
      renderHistoryList();
    }
  } catch (err) {
    console.error('Failed to load history', err);
  }
}

function renderHistoryList() {
  const container = document.getElementById('historyContainer');
  if (!container) return;

  if (historyItems.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-500 text-center py-6">هیچ مێژوویەک پاشەکەوت نەکراوە.</p>`;
    return;
  }

  container.innerHTML = '';
  historyItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 p-3.5 rounded-2xl flex items-center justify-between gap-3 transition-all';
    div.innerHTML = `
      <div class="cursor-pointer flex-1" onclick="reloadHistoryItem('${item.id}')">
        <p class="text-sm font-semibold text-slate-200 hover:text-indigo-400 transition-colors line-clamp-1">${item.topic}</p>
        <p class="text-xs text-slate-500">${item.docType} • ${item.pointCount} points • ${new Date(item.createdAt).toLocaleDateString()}</p>
      </div>
      <button onclick="deleteHistoryItem('${item.id}')" class="text-xs text-rose-400 hover:text-rose-300 p-1.5 hover:bg-rose-500/10 rounded-lg transition-colors">
        🗑️
      </button>
    `;
    container.appendChild(div);
  });
}

async function reloadHistoryItem(id) {
  try {
    const res = await fetch(`/api/history/${id}`);
    const data = await res.json();
    if (data.success) {
      currentData = data.data;
      renderOutlineCards();
      toggleHistoryDrawer(false);
      showToast('📂 ئاوتڵاین لە مێژوو بارکرا!', 'info');

      const resultBox = document.getElementById('resultBox');
      if (resultBox) {
        resultBox.classList.remove('hidden');
        resultBox.scrollIntoView({ behavior: 'smooth' });
      }
    }
  } catch (err) {
    showToast('❌ کێشە لە بارکردنی مێژوو.', 'error');
  }
}

async function deleteHistoryItem(id) {
  try {
    await fetch(`/api/history/${id}`, { method: 'DELETE' });
    historyItems = historyItems.filter(h => h.id !== id);
    renderHistoryList();
    showToast('🗑️ ڕەشکرایەوە.', 'info');
  } catch (err) {
    showToast('❌ کێشە لە ڕەشکردنەوە.', 'error');
  }
}

function toggleHistoryDrawer(show) {
  const drawer = document.getElementById('historyDrawer');
  if (!drawer) return;
  if (show === undefined) {
    drawer.classList.toggle('hidden');
  } else if (show) {
    drawer.classList.remove('hidden');
  } else {
    drawer.classList.add('hidden');
  }
}

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.innerText = msg;
  toast.className = 'fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl text-xs md:text-sm font-semibold shadow-2xl transition-all duration-300 border backdrop-blur-md';

  if (type === 'success') {
    toast.classList.add('bg-emerald-950/90', 'border-emerald-500/50', 'text-emerald-200');
  } else if (type === 'warning') {
    toast.classList.add('bg-amber-950/90', 'border-amber-500/50', 'text-amber-200');
  } else if (type === 'error') {
    toast.classList.add('bg-rose-950/90', 'border-rose-500/50', 'text-rose-200');
  } else {
    toast.classList.add('bg-indigo-950/90', 'border-indigo-500/50', 'text-indigo-200');
  }

  toast.classList.remove('hidden', 'translate-y-10', 'opacity-0');

  setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 3500);
}
