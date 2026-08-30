/**
 * Salar Content Generator - Clean Export Service
 * Exports concise outline lists to downloadable PPTX presentation decks and DOCX Word documents.
 */

const pptxgen = require('pptxgenjs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require('docx');

async function generatePptxBuffer(contentData) {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Salar Content Generator';
  pptx.title = contentData.topic;

  const BG_COLOR = '0B0F19';
  const CARD_BG = '1E293B';
  const TITLE_COLOR = '818CF8';
  const TEXT_COLOR = 'F8FAFC';

  // 1. Title Slide
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: BG_COLOR };

  titleSlide.addShape(pptx.shapes.RECTANGLE, {
    x: 0.8, y: 1.5, w: 8.4, h: 4.2,
    fill: { color: CARD_BG, transparency: 15 },
    line: { color: '334155', width: 1.5 }
  });

  titleSlide.addText((contentData.topic || 'Presentation Outline').toUpperCase(), {
    x: 1.2, y: 2.2, w: 7.6, h: 1.2,
    fontSize: 26, bold: true, color: TITLE_COLOR, align: 'center', breakLine: true
  });

  titleSlide.addText(`Subject: ${contentData.subject || 'General'} • Type: ${contentData.docType || 'Presentation Outline'}`, {
    x: 1.2, y: 3.6, w: 7.6, h: 0.5,
    fontSize: 14, color: TEXT_COLOR, align: 'center'
  });

  // 2. Outline Overview Slide
  const overviewSlide = pptx.addSlide();
  overviewSlide.background = { color: BG_COLOR };

  overviewSlide.addText(`Presentation Outline Structure`, {
    x: 0.8, y: 0.6, w: 8.4, h: 0.6,
    fontSize: 20, bold: true, color: TITLE_COLOR
  });

  const items = contentData.items || [];
  const textRuns = items.map((item, idx) => ({
    text: `${idx + 1}. ${item.title}\n\n`,
    options: { fontSize: 13, color: TEXT_COLOR }
  }));

  overviewSlide.addText(textRuns, {
    x: 0.8, y: 1.4, w: 8.4, h: 5.0
  });

  const buffer = await pptx.write({ outputType: 'nodebuffer' });
  return buffer;
}

async function generateDocxBuffer(contentData) {
  const children = [];

  children.push(
    new Paragraph({
      text: contentData.topic || 'Content Outline',
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 }
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [
        new TextRun({ text: `Subject: `, bold: true, color: '475569' }),
        new TextRun({ text: `${contentData.subject || 'General'}   |   `, color: '1E293B' }),
        new TextRun({ text: `Document Type: `, bold: true, color: '475569' }),
        new TextRun({ text: `${contentData.docType || 'Outline'}`, color: '4F46E5' })
      ]
    }),
    new Paragraph({
      text: `_________________________________________________________________________________`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    }),
    new Paragraph({
      text: `Generated Outline Points:`,
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 150 }
    })
  );

  const items = contentData.items || [];
  items.forEach((item, idx) => {
    children.push(
      new Paragraph({
        text: `${idx + 1}. ${item.title}`,
        spacing: { after: 100 },
        lineSpacing: 240
      })
    );
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}

module.exports = {
  generatePptxBuffer,
  generateDocxBuffer
};
