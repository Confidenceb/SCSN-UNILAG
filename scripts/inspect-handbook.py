from pypdf import PdfReader

pdf_path = r"C:\Users\Noibi Jamiu Gbolahan\Downloads\Department of Chemistry Handbook 2021_114425.pdf"
reader = PdfReader(pdf_path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

terms = [
    "HISTORICAL BACKGROUND",
    "Philosophy of the Degree Programme",
    "Objectives of the Degree Programme",
    "STRUCTURE OF THE DEPARTMENT",
    "Technical Staff",
    "Administrative Staff",
    "ACADEMIC STAFF",
]

for term in terms:
    position = text.lower().find(term.lower())
    print(f"{term}: {position}")

for index in (2, 3, 4, 45, 46, 47, 48):
    page = reader.pages[index]
    print(f"\n=== PAGE {index + 1} ===\n")
    print(page.extract_text() or "")
