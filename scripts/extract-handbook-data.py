import json
import re
import sys

from pypdf import PdfReader

pdf_path = sys.argv[1]
reader = PdfReader(pdf_path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

staff_start = text.find("3.0")
staff_end = text.find("4.0", staff_start)
staff_text = text[staff_start:staff_end if staff_end > staff_start else len(text)]
staff_pattern = re.compile(
    r"(?m)^([A-Z][A-Z.\s\-]{3,35})\s+(?:B\.\s*[A-Za-z]+|B\.Sc|M\.\s*[A-Za-z]+|M\.Phil|M\.Sc|Ph\.\s*D|Dr\.?)"
)
academic_staff = []
for match in staff_pattern.finditer(staff_text):
    name = re.sub(r"\s+", " ", match.group(1).replace("\n", " ")).strip()
    name = name.replace("- ", "-")
    if name and name not in academic_staff:
        academic_staff.append(name)

course_pattern = re.compile(
    r"(?m)^([A-Z]{2,5})\s+(\d{3})\s+(.+?)\s+(\d+)\s+units"
)
courses_by_code = {}
course_conflicts = {}
for match in course_pattern.finditer(text):
    prefix = match.group(1)
    number = int(match.group(2))
    level = number // 100
    if level < 1 or level > 5:
        continue
    code = f"{prefix} {match.group(2)}"
    title = re.sub(r"\s+", " ", match.group(3).strip())
    record = {
        "code": code,
        "title": title,
        "credit_units": int(match.group(4)),
        "level": level * 100,
    }
    existing = courses_by_code.get(code)
    if existing is None:
        # Keep the first course-description occurrence until curriculum tables
        # are read below; they take priority if the handbook has a conflict.
        courses_by_code[code] = record
    elif existing != record:
        course_conflicts[code] = (existing, record)

# The curriculum tables (PDF pages 50-57) contain course codes that do not
# have a matching course-description block. Prefer these table rows whenever
# a description page repeats a code with inconsistent details.
catalog_pattern = re.compile(
    r"(?m)^\s*(CHM|ICH)\s+(\d{3})\s+(.+?)\s+[CE]\s+(\d+)\s*$"
)
catalog_records = {}
for page in reader.pages[49:57]:
    for match in catalog_pattern.finditer(page.extract_text() or ""):
        code = f"{match.group(1)} {match.group(2)}"
        record = {
            "code": code,
            "title": re.sub(r"\s+", " ", match.group(3).strip()),
            "credit_units": int(match.group(4)),
            "level": int(match.group(2)) // 100 * 100,
        }
        catalog_records[code] = record
        existing = courses_by_code.get(code)
        if existing is not None and existing != record:
            course_conflicts[code] = (existing, record)
        courses_by_code[code] = record

# The later year-by-year curriculum tables (PDF pages 55-57) omit the C/E
# status column, so parse their CHM/ICH rows separately. These tables are the
# authority for 300-500 level course titles and unit counts.
year_catalog_pattern = re.compile(
    r"(?m)^\s*(CHM|ICH)\s+(\d{3})\s+(.+?)\s+(\d+)\s*$"
)
for page in reader.pages[54:57]:
    for match in year_catalog_pattern.finditer(page.extract_text() or ""):
        code = f"{match.group(1)} {match.group(2)}"
        record = {
            "code": code,
            "title": re.sub(r"\s+", " ", match.group(3).strip()),
            "credit_units": int(match.group(4)),
            "level": int(match.group(2)) // 100 * 100,
        }
        existing = courses_by_code.get(code)
        if existing is not None and existing != record:
            course_conflicts[code] = (existing, record)
        catalog_records[code] = record
        courses_by_code[code] = record

# CHM 317 is listed as 2 units in the semester table and its course outline;
# the year-by-year elective table has a conflicting 1-unit value.
courses_by_code["CHM 317"] = {
    "code": "CHM 317",
    "title": "Atomic Spectroscopy",
    "credit_units": 2,
    "level": 300,
}
catalog_records["CHM 317"] = courses_by_code["CHM 317"]

for code, (kept, ignored) in course_conflicts.items():
    catalog_record = catalog_records.get(code)
    if catalog_record:
        print(
            f"Conflicting handbook details for {code}; using curriculum table "
            f"'{catalog_record['title']}' ({catalog_record['credit_units']} units).",
            file=sys.stderr,
        )
    else:
        print(
            f"Conflicting handbook details for {code}; keeping first listed "
            f"'{kept['title']}' ({kept['credit_units']} units).",
            file=sys.stderr,
        )

print(
    json.dumps(
        {"academic_staff": academic_staff, "courses": list(courses_by_code.values())}
    )
)
