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

const handbookName = path.basename(pdfPath);
const storagePath = `handbooks/${handbookName}`;
const pdfBytes = fs.readFileSync(pdfPath);

const { error: uploadError } = await supabase.storage
  .from("academic-materials")
  .upload(storagePath, pdfBytes, {
    contentType: "application/pdf",
    cacheControl: "3600",
    upsert: true,
  });

if (uploadError) throw new Error(`PDF upload failed: ${uploadError.message}`);

const { data: existingMaterials } = await supabase
  .from("materials")
  .select("id")
  .eq("storage_path", storagePath)
  .limit(1);

if (!existingMaterials?.length) {
  const { error: materialError } = await supabase.from("materials").insert({
    title: "Department of Chemistry Handbook 2021",
    description:
      "Official department handbook containing departmental history, programmes, facilities and academic information.",
    material_type: "department_handbook",
    storage_path: storagePath,
    original_filename: handbookName,
    mime_type: "application/pdf",
    file_size_bytes: pdfBytes.length,
    status: "published",
    published_at: new Date().toISOString(),
  });
  if (materialError)
    throw new Error(`Handbook record failed: ${materialError.message}`);
}

const { data: session, error: sessionError } = await supabase
  .from("executive_sessions")
  .upsert(
    {
      title: "The Synergists — 26/27",
      theme: "The Synergists... 26/27 Executive Session",
      is_featured: true,
      status: "published",
    },
    { onConflict: "title" },
  )
  .select("id")
  .single();

if (sessionError)
  throw new Error(`Executive session failed: ${sessionError.message}`);

const executives = [
  {
    full_name: "Ufuoma Efemena",
    position: "President",
    nickname: "Efemeleee",
    level_text: "400 level",
    birthday: "14th February",
    hobbies: [
      "Creating Content",
      "Reading",
      "Networking with people",
      "Having fun",
    ],
    socials: { instagram: "Efemena Fortune", linkedin: "Efemena Fortune" },
    sort_order: 1,
  },
  {
    full_name: "Noibi Jamiu",
    position: "Vice President",
    nickname: "OlaCloud",
    level_text: "300 level",
    birthday: "15th December",
    hobbies: [
      "Watching historians and archeologists",
      "Reading about cultures and politics",
    ],
    socials: {
      instagram: "olacloud15",
      tiktok: "olacloud15",
      linkedin: "Jamiu Noibi",
    },
    sort_order: 2,
  },
  {
    full_name: "Shifatu Ameerat Abidemi",
    position: "General Secretary",
    nickname: null,
    level_text: "300 level",
    birthday: "2nd February",
    hobbies: ["Reading novels", "Networking"],
    socials: { instagram: "cisumcode", linkedin: "Shifatu Ameerat" },
    sort_order: 3,
  },
  {
    full_name: "James Oluwabusola Uzoamaka",
    position: "Assistant General Secretary",
    nickname: "Bubu/Bjaymez",
    level_text: "400 level",
    birthday: "19th September",
    hobbies: [
      "Dancing",
      "Painting",
      "Taking pictures",
      "Listening to music",
      "Gaming",
      "Travelling",
    ],
    socials: { instagram: "Oluwabusolaj", tiktok: "Busolajay" },
    sort_order: 4,
  },
  {
    full_name: "Akanni Sarah",
    position: "Welfare Secretary",
    nickname: "1 mole",
    level_text: "400 level",
    birthday: "23rd June",
    hobbies: [
      "Talking",
      "Watching movies",
      "Night walks",
      "Networking",
      "Having fun",
    ],
    socials: {
      instagram: "Akanni Sarah",
      tiktok: "Imole015",
      linkedin: "Sarah Akanni",
    },
    sort_order: 5,
  },
  {
    full_name: "Nelson Jerry Emmanuel",
    position: "Treasurer",
    nickname: null,
    level_text: "300 level",
    birthday: "2nd January",
    hobbies: ["Football", "Networking"],
    socials: { instagram: "iamnelsonjerry_", x: "Nelson359jerry" },
    sort_order: 6,
  },
  {
    full_name: "Oluwatobiloba Ipadeola",
    position: "Financial Secretary",
    nickname: "Inspi",
    level_text: "400 level",
    birthday: "9th March",
    hobbies: ["Football", "Partying"],
    socials: { instagram: "thobzzzzz" },
    sort_order: 7,
  },
  {
    full_name: "Fashola Fatiha",
    position: "PRO",
    nickname: "Nikky",
    level_text: "300 level",
    birthday: "23rd November",
    hobbies: ["Reading novels", "Socialising"],
    socials: {
      tiktok: "babeey16",
      instagram: "Fatiha5911",
      linkedin: "Titlayo undefined",
    },
    sort_order: 8,
  },
  {
    full_name: "Adesanya Kehinde Joseph",
    position: "Social Secretary",
    nickname: "Metrowrld",
    level_text: "500 level",
    birthday: "31st December",
    hobbies: ["Writing", "Partying"],
    socials: { instagram: "itz Kenny" },
    sort_order: 9,
  },
  {
    full_name: "Awoniran Abdulmateen",
    position: "Sport Secretary",
    nickname: "A. Mateen",
    level_text: "300 level",
    birthday: "22nd November",
    hobbies: ["Football", "Designing"],
    socials: { instagram: "Abdulmateen AlMajeed" },
    sort_order: 10,
  },
];

for (const executive of executives) {
  const { error } = await supabase.from("executives").upsert(
    {
      session_id: session.id,
      ...executive,
      status: "published",
    },
    { onConflict: "session_id,position" },
  );
  if (error)
    throw new Error(
      `Executive import failed for ${executive.full_name}: ${error.message}`,
    );
}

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

console.log(
  `Imported ${executives.length} executives, ${handbookData.academic_staff.length} academic staff, ${peopleData.lecturers.length} enriched lecturer profiles, ${peopleData.staff.length} technical/administrative staff, and ${handbookData.courses.length} courses.`,
);

console.log(
  `Imported ${executives.length} executives, ${handbookData.academic_staff.length} academic staff, ${handbookData.courses.length} undergraduate courses, and uploaded ${handbookName}.`,
);
