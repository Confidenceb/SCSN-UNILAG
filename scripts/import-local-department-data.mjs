import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const pdfPath =
  "C:\\Users\\Noibi Jamiu Gbolahan\\Downloads\\Department of Chemistry Handbook 2021_114425.pdf";

if (!fs.existsSync(pdfPath)) {
  throw new Error(`Handbook not found: ${pdfPath}`);
}

const envLocalPath = path.join(process.cwd(), ".env.local");
const envLocal = fs.existsSync(envLocalPath)
  ? Object.fromEntries(
      fs
        .readFileSync(envLocalPath, "utf8")
        .split(/\r?\n/)
        .filter(
          (line) => line && !line.trim().startsWith("#") && line.includes("="),
        )
        .map((line) => {
          const separator = line.indexOf("=");
          return [
            line.slice(0, separator).trim(),
            line.slice(separator + 1).trim(),
          ];
        }),
    )
  : {};

const apiUrl = "http://127.0.0.1:54321";
const secretKey =
  process.env.SUPABASE_LOCAL_SECRET_KEY || envLocal.SUPABASE_SECRET_KEY;
if (!secretKey) {
  throw new Error(
    "Set SUPABASE_SECRET_KEY in .env.local to the local secret key from Supabase status. This secret is never committed.",
  );
}

const supabase = createClient(apiUrl, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const pythonExecutable = path.join(
  process.cwd(),
  ".venv",
  "Scripts",
  "python.exe",
);
const extractorPath = path.join(
  process.cwd(),
  "scripts",
  "extract-handbook-data.py",
);
const extracted = spawnSync(pythonExecutable, [extractorPath, pdfPath], {
  encoding: "utf8",
  cwd: process.cwd(),
});
if (extracted.status !== 0) {
  throw new Error(
    `Handbook extraction failed: ${extracted.stderr || extracted.stdout}`,
  );
}
const handbookData = JSON.parse(extracted.stdout);

for (const programName of ["Chemistry", "Industrial Chemistry"]) {
  const slug = programName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
  const { data: program, error: programError } = await supabase
    .from("academic_programs")
    .upsert(
      { name: programName, slug, status: "published" },
      { onConflict: "slug" },
    )
    .select("id")
    .single();
  if (programError)
    throw new Error(
      `Program import failed for ${programName}: ${programError.message}`,
    );

  for (const levelName of [
    "100 Level",
    "200 Level",
    "300 Level",
    "400 Level",
    "500 Level",
  ]) {
    const levelNumber = Number(levelName.split(" ")[0]);
    const { error: levelError } = await supabase
      .from("levels")
      .upsert(
        { program_id: program.id, name: levelName, sort_order: levelNumber },
        { onConflict: "program_id,name" },
      );
    if (levelError)
      throw new Error(
        `Level import failed for ${programName} ${levelName}: ${levelError.message}`,
      );
  }
}

for (const lecturerName of handbookData.academic_staff) {
  const { error } = await supabase.from("lecturers").upsert(
    {
      full_name: lecturerName,
      status: "published",
    },
    { onConflict: "full_name" },
  );
  if (error)
    throw new Error(
      `Lecturer import failed for ${lecturerName}: ${error.message}`,
    );
}

for (const course of handbookData.courses) {
  const programName = course.code.startsWith("ICH")
    ? "Industrial Chemistry"
    : "Chemistry";
  const levelName = `${course.level} Level`;
  const { data: program } = await supabase
    .from("academic_programs")
    .select("id")
    .eq("name", programName)
    .single();
  if (!program) continue;
  const { data: level } = await supabase
    .from("levels")
    .select("id")
    .eq("program_id", program.id)
    .eq("name", levelName)
    .single();
  if (!level) continue;
  const { error } = await supabase.from("courses").upsert(
    {
      program_id: program.id,
      level_id: level.id,
      course_code: course.code,
      title: course.title,
      credit_units: course.credit_units,
      description:
        "Official course title and credit units from the Department of Chemistry Handbook.",
      status: "published",
    },
    { onConflict: "program_id,course_code" },
  );
  if (error)
    throw new Error(
      `Course import failed for ${course.code}: ${error.message}`,
    );
}

const peopleExtractorPath = path.join(
  process.cwd(),
  "scripts",
  "extract-handbook-people.py",
);
const peopleExtracted = spawnSync(
  pythonExecutable,
  [peopleExtractorPath, pdfPath],
  { encoding: "utf8", cwd: process.cwd() },
);
if (peopleExtracted.status !== 0) {
  throw new Error(
    `Handbook people extraction failed: ${peopleExtracted.stderr || peopleExtracted.stdout}`,
  );
}
const peopleData = JSON.parse(peopleExtracted.stdout);

for (const lecturer of peopleData.lecturers) {
  const { error } = await supabase.from("lecturers").upsert(
    {
      full_name: lecturer.name,
      qualification: lecturer.qualification || null,
      designation: lecturer.designation || null,
      specialization: lecturer.specialization || null,
      status: "published",
    },
    { onConflict: "full_name" },
  );
  if (error)
    throw new Error(
      `Lecturer enrichment failed for ${lecturer.name}: ${error.message}`,
    );
}

for (const staffMember of peopleData.staff) {
  const { error } = await supabase.from("non_teaching_staff").upsert(
    {
      full_name: staffMember.name,
      role_title: staffMember.designation,
      unit: staffMember.unit,
      biography: staffMember.qualification || null,
      status: "published",
    },
    { onConflict: "full_name" },
  );
  if (error)
    throw new Error(
      `Staff import failed for ${staffMember.name}: ${error.message}`,
    );
}

console.log(`Imported ${handbookData.academic_staff.length} academic staff, ${peopleData.lecturers.length} enriched lecturer profiles, ${peopleData.staff.length} technical/administrative staff, and ${handbookData.courses.length} courses from handbook data. The PDF was used only as an extraction source.`);
