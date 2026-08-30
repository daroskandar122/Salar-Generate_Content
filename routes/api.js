const express = require('express');
const router = express.Router();
const { generateContent } = require('../services/generatorService');
const { generatePptxBuffer, generateDocxBuffer } = require('../services/exportService');
const { getHistory, getHistoryById, saveHistory, deleteHistory } = require('../services/historyService');

// POST /api/generate
router.post('/generate', (req, res) => {
  try {
    const { topic, subject, docType, pointCount } = req.body;
    if (!topic || topic.trim() === '') {
      return res.status(400).json({ error: 'Topic is required.' });
    }

    const generated = generateContent({
      topic,
      subject,
      docType,
      pointCount
    });

    saveHistory(generated);

    return res.json({ success: true, data: generated });
  } catch (err) {
    console.error('Error generating content:', err);
    return res.status(500).json({ error: 'Failed to generate content', details: err.message });
  }
});

// POST /api/export/pptx
router.post('/export/pptx', async (req, res) => {
  try {
    const contentData = req.body;
    if (!contentData || !contentData.topic) {
      return res.status(400).json({ error: 'Invalid content data provided for PPTX export.' });
    }

    const buffer = await generatePptxBuffer(contentData);
    const safeFilename = (contentData.topic || 'Presentation').replace(/[^a-z0-9]/gi, '_').toLowerCase();

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}_outline.pptx"`);
    return res.send(buffer);
  } catch (err) {
    console.error('Error exporting PPTX:', err);
    return res.status(500).json({ error: 'Failed to export PowerPoint presentation', details: err.message });
  }
});

// POST /api/export/docx
router.post('/export/docx', async (req, res) => {
  try {
    const contentData = req.body;
    if (!contentData || !contentData.topic) {
      return res.status(400).json({ error: 'Invalid content data provided for DOCX export.' });
    }

    const buffer = await generateDocxBuffer(contentData);
    const safeFilename = (contentData.topic || 'Report').replace(/[^a-z0-9]/gi, '_').toLowerCase();

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}_outline.docx"`);
    return res.send(buffer);
  } catch (err) {
    console.error('Error exporting DOCX:', err);
    return res.status(500).json({ error: 'Failed to export Word document', details: err.message });
  }
});

// GET /api/history
router.get('/history', (req, res) => {
  try {
    const items = getHistory();
    return res.json({ success: true, history: items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load history.' });
  }
});

// GET /api/history/:id
router.get('/history/:id', (req, res) => {
  try {
    const item = getHistoryById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'History item not found.' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch history item.' });
  }
});

// DELETE /api/history/:id
router.delete('/history/:id', (req, res) => {
  try {
    deleteHistory(req.params.id);
    return res.json({ success: true, message: 'Item deleted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete history item.' });
  }
});

module.exports = router;
