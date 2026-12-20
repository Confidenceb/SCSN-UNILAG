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
courses = []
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
    if record not in courses:
        courses.append(record)

print(json.dumps({"academic_staff": academic_staff, "courses": courses}))
