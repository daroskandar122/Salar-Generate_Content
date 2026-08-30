/**
 * Salar Content Generator Engine
 * Distinct, human-like outline generators for Presentations vs Academic Reports.
 */

function generateContent({ topic, subject = 'General Academic', docType = 'Presentation', pointCount = 8 }) {
  const count = parseInt(pointCount) || 8;
  const cleanTopic = topic.trim();
  const cleanSubject = subject.trim() || 'Academic Studies';
  const isPresentation = docType === 'Presentation';

  const items = isPresentation
    ? generatePresentationOutline(cleanTopic, cleanSubject, count)
    : generateReportOutline(cleanTopic, cleanSubject, count);

  return {
    id: 'gen_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    createdAt: new Date().toISOString(),
    topic: cleanTopic,
    subject: cleanSubject,
    docType,
    pointCount: count,
    items
  };
}

/**
 * Presentation Outline Generator (Slide Deck Titles)
 */
function generatePresentationOutline(topic, subject, count) {
  const items = [];

  // Slide 1: Introduction Slide
  items.push({
    pointNumber: 1,
    typeTag: 'Slide 1',
    title: `Introduction & Topic Overview of ${topic}`
  });

  const slidePool = [
    `Core Working Mechanism & Principles`,
    `Main System Architecture & Components`,
    `Key Applications in ${subject}`,
    `Primary Advantages & Strengths`,
    `Current Bottlenecks & Limitations`,
    `Performance Benchmarks & Comparisons`,
    `Cost, Efficiency & Operational Needs`,
    `Recent Technological Breakthroughs`,
    `Future Trends & Market Outlook`,
    `Key Formulas & Governing Equations`
  ];

  const bodyCount = Math.max(1, count - 2);

  for (let i = 0; i < bodyCount; i++) {
    const slideTitle = slidePool[i % slidePool.length].replace('${subject}', subject);
    items.push({
      pointNumber: items.length + 1,
      typeTag: `Slide ${items.length + 1}`,
      title: slideTitle
    });
  }

  // Final Slide: Conclusion
  items.push({
    pointNumber: items.length + 1,
    typeTag: `Slide ${items.length + 1}`,
    title: `Conclusion & Key Presentation Takeaways`
  });

  return items;
}

/**
 * Academic Report Outline Generator (Numbered Chapter Headings)
 */
function generateReportOutline(topic, subject, count) {
  const items = [];

  // Section 1.0: Introduction
  items.push({
    pointNumber: 1,
    typeTag: 'Section 1.0',
    title: `1.0 Introduction & Background Study of ${topic}`
  });

  const reportPool = [
    `Literature Review & Theoretical Framework`,
    `System Methodology & Operational Design`,
    `Analytical Model & Governing Equations`,
    `Experimental Setup & Data Collection`,
    `Results & Quantitative Analysis`,
    `Discussion & Comparative Performance`,
    `Practical Usability & Operational Constraints`,
    `Economic Assessment & Environmental Impact`,
    `Emerging Innovations in ${subject}`,
    `Implementation Guidelines & Recommendations`
  ];

  const bodyCount = Math.max(1, count - 2);

  for (let i = 0; i < bodyCount; i++) {
    const secNum = `${i + 2}.0`;
    const secTitle = `${secNum} ${reportPool[i % reportPool.length].replace('${subject}', subject)}`;
    items.push({
      pointNumber: items.length + 1,
      typeTag: `Section ${secNum}`,
      title: secTitle
    });
  }

  // Final Section: Conclusion & References
  const finalSecNum = `${items.length + 1}.0`;
  items.push({
    pointNumber: items.length + 1,
    typeTag: `Section ${finalSecNum}`,
    title: `${finalSecNum} Conclusion & Academic References`
  });

  return items;
}

module.exports = {
  generateContent
};
