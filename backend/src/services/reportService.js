import PDFDocument from "pdfkit";
import { roleProfiles } from "../data/roleProfiles.js";
import { getReportTemplate } from "../data/reportTemplates.js";

const renderTagRow = (doc, items = [], theme, options = {}) => {
  const startX = options.x || doc.x;
  let cursorX = startX;
  let cursorY = options.y || doc.y;
  const maxWidth = options.maxWidth || 470;

  items.forEach((item) => {
    const text = String(item);
    const chipWidth = doc.widthOfString(text) + 22;
    const chipHeight = 22;

    if (cursorX + chipWidth > startX + maxWidth) {
      cursorX = startX;
      cursorY += chipHeight + 8;
    }

    doc
      .roundedRect(cursorX, cursorY, chipWidth, chipHeight, 10)
      .fillAndStroke(theme.chip, theme.border);

    doc
      .fillColor(theme.ink)
      .font("Helvetica")
      .fontSize(9)
      .text(text, cursorX + 11, cursorY + 7, {
        width: chipWidth - 16,
        lineBreak: false
      });

    cursorX += chipWidth + 8;
  });

  doc.moveDown();
  doc.y = cursorY + 32;
};

const sectionTitle = (doc, title, theme) => {
  doc
    .moveDown(0.8)
    .font("Helvetica-Bold")
    .fontSize(13)
    .fillColor(theme.accent)
    .text(title);

  const lineY = doc.y + 4;
  doc
    .moveTo(55, lineY)
    .lineTo(doc.page.width - 55, lineY)
    .lineWidth(1)
    .strokeColor(theme.border)
    .stroke();

  doc.moveDown(0.55);
  doc.fillColor(theme.ink);
};

const bulletList = (doc, items = [], theme) => {
  items.forEach((item) => {
    doc
      .font("Helvetica")
      .fontSize(10.5)
      .fillColor(theme.ink)
      .text(`- ${item}`, {
        lineGap: 3
      });
    doc.moveDown(0.2);
  });
};

const renderInsightCard = (doc, { eyebrow, title, body }, theme) => {
  const startY = doc.y;
  const cardHeight = 88;

  doc
    .roundedRect(55, startY, 445, cardHeight, 18)
    .fillAndStroke(theme.panel, theme.border);

  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor(theme.accent)
    .text(eyebrow, 72, startY + 14, {
      width: 200
    });
  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(theme.ink)
    .text(title, 72, startY + 30, {
      width: 250
    });
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(theme.muted)
    .text(body, 72, startY + 49, {
      width: 340,
      lineGap: 3
    });

  doc
    .roundedRect(420, startY + 18, 60, 42, 14)
    .fill(theme.accent);
  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor("white")
    .text("Focus", 420, startY + 24, {
      width: 60,
      align: "center"
    });
  doc
    .font("Helvetica")
    .fontSize(9)
    .text("Role fit", 420, startY + 38, {
      width: 60,
      align: "center"
    });

  doc.y = startY + cardHeight + 10;
};

const scoreRow = (doc, item, theme) => {
  const startY = doc.y;
  doc
    .font("Helvetica-Bold")
    .fontSize(10.5)
    .fillColor(theme.ink)
    .text(item.label, 55, startY, { width: 220 });

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(theme.muted)
    .text(`${item.value}/${item.max}`, 430, startY, {
      width: 70,
      align: "right"
    });

  const trackX = 55;
  const trackY = startY + 18;
  const trackWidth = 445;
  const fillWidth = item.value > 0 ? Math.max(10, (item.value / item.max) * trackWidth) : 0;

  doc
    .roundedRect(trackX, trackY, trackWidth, 8, 4)
    .fill(theme.track);

  if (fillWidth > 0) {
    doc
      .roundedRect(trackX, trackY, fillWidth, 8, 4)
      .fill(theme.accent);
  }

  doc.y = trackY + 14;
  doc.moveDown(0.35);
};

const jobBlock = (doc, job, theme) => {
  const title = job.title || "Untitled role";
  const company = job.company || "Unknown company";
  const location = job.location || "Remote";
  const matchedSkills = Array.isArray(job.matchedSkills) ? job.matchedSkills : [];

  doc
    .roundedRect(55, doc.y, 445, 74, 14)
    .fillAndStroke(theme.chip, theme.border);

  const boxY = doc.y - 74;

  doc
    .font("Helvetica-Bold")
    .fontSize(11.5)
    .fillColor(theme.ink)
    .text(title, 70, boxY + 14, { width: 250 });
  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(theme.muted)
    .text(`${company} | ${location}`, 70, boxY + 30, { width: 260 });
  doc
    .font("Helvetica")
    .fontSize(9.5)
    .fillColor(theme.olive)
    .text(`Matched: ${matchedSkills.join(", ") || "None"}`, 70, boxY + 48, {
      width: 300
    });

  doc
    .roundedRect(420, boxY + 18, 62, 34, 12)
    .fill(theme.olive);
  doc
    .font("Helvetica-Bold")
    .fontSize(14)
    .fillColor("white")
    .text(`${job.matchPercentage || 0}%`, 420, boxY + 28, {
      width: 62,
      align: "center"
    });

  doc.moveDown(0.7);
};

const addHeader = (doc, analysis, template, theme) => {
  doc
    .rect(0, 0, doc.page.width, 156)
    .fill(theme.panel);

  doc
    .rect(0, 0, 20, 156)
    .fill(theme.accent);

  doc
    .circle(doc.page.width - 54, 40, 36)
    .fillOpacity(0.14)
    .fill(theme.accent);
  doc.fillOpacity(1);

  doc
    .fillColor(theme.accent)
    .font("Helvetica-Bold")
    .fontSize(10)
    .text(template.kicker, 55, 38);
  doc
    .fillColor(theme.ink)
    .font("Helvetica-Bold")
    .fontSize(24)
    .text(`${analysis.targetRole} Readiness Report`, 55, 56);
  doc
    .fillColor(theme.muted)
    .font("Helvetica")
    .fontSize(10.5)
    .text(`Generated on ${new Date(analysis.createdAt).toLocaleString()}`, 55, 88);

  doc
    .font("Helvetica")
    .fontSize(10)
    .text(
      roleProfiles[analysis.targetRole]?.description ||
        "Role-specific readiness snapshot based on resume evidence.",
      55,
      106,
      { width: 290, lineGap: 3 }
    );

  doc
    .roundedRect(385, 38, 110, 78, 18)
    .fill(theme.accent);
  doc
    .fillColor("white")
    .font("Helvetica")
    .fontSize(10)
    .text(template.readinessLabel, 385, 52, {
      width: 110,
      align: "center"
    });
  doc
    .font("Helvetica-Bold")
    .fontSize(28)
    .text(`${analysis.score}/100`, 385, 68, {
      width: 110,
      align: "center"
    });

  doc.y = 178;
};

const ensureSpace = (doc, minimum = 110) => {
  if (doc.y + minimum > doc.page.height - 60) {
    doc.addPage();
  }
};

export const buildAnalysisPdfBuffer = async (analysis) => {
  const template = getReportTemplate(analysis.targetRole);
  const theme = template.palette;
  const detectedSkills = Array.isArray(analysis.detectedSkills) ? analysis.detectedSkills : [];
  const missingSkills = Array.isArray(analysis.missingSkills) ? analysis.missingSkills : [];
  const scoreBreakdown = Array.isArray(analysis.scoreBreakdown) ? analysis.scoreBreakdown : [];
  const strengths = Array.isArray(analysis.strengths) ? analysis.strengths : [];
  const suggestions = Array.isArray(analysis.suggestions) ? analysis.suggestions : [];
  const priorityFixes = Array.isArray(analysis.coach?.priorityFixes)
    ? analysis.coach.priorityFixes
    : suggestions;
  const interviewFocus = Array.isArray(analysis.coach?.interviewFocus)
    ? analysis.coach.interviewFocus
    : missingSkills;
  const jobs = Array.isArray(analysis.matchedJobs) ? analysis.matchedJobs.slice(0, 3) : [];
  const doc = new PDFDocument({
    size: "A4",
    margin: 55
  });

  const chunks = [];

  doc.on("data", (chunk) => chunks.push(chunk));

  const bufferPromise = new Promise((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  addHeader(doc, analysis, template, theme);

  sectionTitle(doc, template.overviewTitle, theme);
  renderInsightCard(
    doc,
    {
      eyebrow: "Role Focus",
      title: analysis.targetRole,
      body: template.overviewIntro
    },
    theme
  );
  doc
    .font("Helvetica")
    .fontSize(10.5)
    .fillColor(theme.ink)
    .text(`Guidance mode: ${analysis.mode === "openai-live" ? "OpenAI live" : "Offline guidance"}`);
  doc.moveDown(0.35);
  doc
    .fillColor(theme.muted)
    .text(analysis.coach?.summary || "No coach summary available.", {
      lineGap: 3
    });

  ensureSpace(doc, 160);
  sectionTitle(doc, template.hiringLensTitle, theme);
  bulletList(doc, template.hiringLens, theme);

  ensureSpace(doc);
  sectionTitle(doc, "Detected Skills", theme);
  renderTagRow(doc, detectedSkills.length ? detectedSkills : ["No skills detected"], theme);

  ensureSpace(doc);
  sectionTitle(doc, template.missingSkillsTitle, theme);
  renderTagRow(doc, missingSkills.length ? missingSkills : ["No major gaps detected"], theme);

  ensureSpace(doc);
  sectionTitle(doc, template.scoreTitle, theme);
  scoreBreakdown.forEach((item) => {
    scoreRow(doc, item, theme);
  });

  ensureSpace(doc, 150);
  sectionTitle(doc, template.strengthsTitle, theme);
  bulletList(doc, strengths.length ? strengths : ["No strengths available."], theme);

  ensureSpace(doc, 150);
  sectionTitle(doc, template.fixesTitle, theme);
  bulletList(doc, priorityFixes.length ? priorityFixes : ["No priority fixes available."], theme);

  ensureSpace(doc, 150);
  sectionTitle(doc, template.buildPlanTitle, theme);
  bulletList(doc, template.buildPlan, theme);

  ensureSpace(doc, 130);
  sectionTitle(doc, "Recruiter Perspective", theme);
  doc
    .font("Helvetica")
    .fontSize(10.5)
    .fillColor(theme.muted)
    .text(
      analysis.coach?.recruiterPerspective ||
        "No recruiter perspective is available for this analysis.",
      {
        lineGap: 4
      }
    );

  ensureSpace(doc, 140);
  sectionTitle(doc, template.interviewTitle, theme);
  renderTagRow(
    doc,
    interviewFocus.length ? interviewFocus : ["No interview focus available"],
    theme
  );

  ensureSpace(doc, 170);
  sectionTitle(doc, template.jobsTitle, theme);

  if (jobs.length) {
    jobs.forEach((job) => {
      ensureSpace(doc, 95);
      jobBlock(doc, job, theme);
    });
  } else {
    doc
      .font("Helvetica")
      .fontSize(10.5)
      .fillColor(theme.muted)
      .text("No job matches were available for this report.");
  }

  doc.end();
  return bufferPromise;
};
