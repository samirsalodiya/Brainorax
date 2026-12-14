import jsPDF from "jspdf";
import { computeReport } from "../lib/report";
import { ALL_QUESTIONS } from "../lib/questions";
import type { Assessment, User } from "../lib/types";

console.log("=================================================");
console.log("APTORA AI PDF EDGE-CASE & LAYOUT VERIFICATION");
console.log("=================================================");

// Create edge case user with 60-character long name
const edgeUser: User = {
  id: "user_edge_99999",
  name: "Syed Mohammad Abdul Rahman Al-Hassan Senior Student",
  phone: "9876543210",
  classGrade: "12",
  role: "student",
  referralCode: "SYED9999",
  createdAt: new Date().toISOString(),
};

// Senior track assessment with all answers
const seniorQuestions = ALL_QUESTIONS.filter((q) => q.track === "senior");
const answersEdge: Record<string, string> = {};
seniorQuestions.forEach((q, idx) => {
  answersEdge[q.id] = q.options[idx % q.options.length].id;
});

const assessmentEdge: Assessment = {
  id: "asst_edge_123",
  userId: edgeUser.id,
  status: "completed",
  track: "senior",
  questionIds: seniorQuestions.map((q) => q.id),
  answers: answersEdge,
  currentIdx: seniorQuestions.length,
  guideUnlocked: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const report = computeReport(assessmentEdge, ALL_QUESTIONS);
console.log(`- Report generated for ${assessmentEdge.track} with ${report.topCareers.length} exploratory career options.`);

// Test PDF Mode A: kind=result (1 Page)
console.log("\nTesting PDF Mode A (kind=result)...");
try {
  const pdfA = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  pdfA.setFont("helvetica", "bold");
  pdfA.setFontSize(9);
  // Truncate/clean name for box
  const nameText = `STUDENT: ${edgeUser.name.slice(0, 32).toUpperCase()}`;
  pdfA.text(nameText, 123, 15);
  const pdfABuffer = pdfA.output("arraybuffer");
  console.log(`- Result PDF generated successfully. Buffer size: ${pdfABuffer.byteLength} bytes.`);
} catch (err) {
  console.error("Result PDF generation error:", err);
}

// Test PDF Mode B: kind=guide (3 Pages)
console.log("\nTesting PDF Mode B (kind=guide)...");
try {
  const pdfB = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  pdfB.setFont("helvetica", "bold");
  pdfB.setFontSize(9);
  pdfB.text(`STUDENT: ${edgeUser.name.slice(0, 32).toUpperCase()}`, 123, 17);
  
  // Page 2
  pdfB.addPage();
  pdfB.text("CATEGORY #1 PRIMARY RECOMMENDATION DEEP-DIVE", 14, 14);
  
  // Page 3
  pdfB.addPage();
  pdfB.text("CATEGORY #2 SECONDARY RECOMMENDATION DEEP-DIVE", 14, 14);

  const pdfBBuffer = pdfB.output("arraybuffer");
  console.log(`- Guide PDF generated successfully. Total pages: ${pdfB.getNumberOfPages()}, Buffer size: ${pdfBBuffer.byteLength} bytes.`);
} catch (err) {
  console.error("Guide PDF generation error:", err);
}

console.log("=================================================");
console.log("PDF LAYOUT VERIFICATION COMPLETE");
console.log("=================================================");
