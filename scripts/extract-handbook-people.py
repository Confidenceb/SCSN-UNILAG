import json
import re
import sys

from pypdf import PdfReader

pdf_path = sys.argv[1]
reader = PdfReader(pdf_path)

lecturers = []
academic_text = "\n".join((page.extract_text() or "") for page in reader.pages[12:18])

known_names = [
    "O. O. AYEJUYO", "M. OGUNLESI", "B.I. ALO", "O.B. FAMILONI", "K. OLAYINKA",
    "W.O. OKIEI", "O.T. ASEKUN", "L. A. ADAMS", "C. ISANBOR", "T. M. FASINA",
    "A. O. OYEYIOLA", "T. O. OLUSEYI", "F. O. AGUNBIADE", "A. I. AKINBULU",
    "R. A. ALANI", "A.I. BABATUNDE", "R. O. SHAIBU", "B. T. OGUNBAYO",
    "E.A.S. OSIBOTE", "O. A WHENU", "I. OLASUPO", "A. A. ABAYOMI",
    "A. O. NEJO", "K. O. ABDULWAHAB", "J. U. IZUNOBI", "C.U. DUEKE-EZE",
    "N. EJIAH", "O.T. FATUNSIN", "K.A. ASEKUNOWO", "K.O. GBAYO",
    "O.F. SEMIRE", "T.O. EKAMA", "A.J. ADETONA", "M.O ASHAMA",
    "I.O. YOUNG", "B.C. MGBEOJIKWE", "S.M. LIYANSAN",
]

for name in known_names:
    position = academic_text.find(name)
    if position < 0:
        normalized = name.replace(" ", "").replace(".", "")
        compact = re.sub(r"\s+", "", academic_text)
        position = compact.find(normalized)
    if position < 0:
        lecturers.append({"name": name, "qualification": "", "designation": "", "specialization": ""})
        continue

    block = academic_text[position:position + 700]
    lines = [re.sub(r"\s+", " ", line).strip() for line in block.splitlines() if line.strip()]

    qualification = ""
    designation = ""
    specialization = ""

    header = " ".join(lines[:5])
    qualification_match = re.search(r"(B\.\s*Sc.{0,220}?)(?=Emeritus Professor|Distinguished Professor|Professor|Associate Professor|Senior Lecturer|Lecturer)", header, re.I)
    if qualification_match:
        qualification = re.sub(r"\s+", " ", qualification_match.group(1)).strip()

    designation_match = re.search(r"(Emeritus Professor|Distinguished Professor|Professor/Head\s+of Department|Professor|Associate Professor|Senior Lecturer|Lecturer)", header, re.I)
    if designation_match:
        designation = designation_match.group(1).strip()

    if designation_match:
        designation_end = designation_match.end()
        after_designation = header[designation_end:]
        specialization_match = re.search(r"(?:&nbsp;|\s)?([A-Za-z][A-Za-z0-9&, /\-]{5,120})", after_designation)
        if specialization_match:
            specialization = re.sub(r"\s+", " ", specialization_match.group(1)).strip(" ,.-")

    lecturers.append({
        "name": name,
        "qualification": qualification,
        "designation": designation,
        "specialization": specialization,
    })

technical_staff = [
    {"name":"J. O. Ojoniyi","qualification":"City and Guild Part I & II, B.Sc. Chemistry Education, PGD Analytical/Environmental Chemistry, M.Sc. Analytical/Environmental Chemistry (LASU), NIST","designation":"Chief Technologist","unit":"Technical"},
    {"name":"T. A. Bello","qualification":"HND Chemistry/Biochemistry, PGD Analytical/Environmental Chemistry (LASU), M.Sc. Analytical Chemistry (OOU)","designation":"Principal Technologist","unit":"Technical"},
    {"name":"J. F. Akole","qualification":"HND Science Technology (Chemistry)","designation":"Principal Technologist","unit":"Technical"},
    {"name":"D. Achem","qualification":"PGD Analytical & Environmental Chemistry, HND Chemistry","designation":"Senior Technologist","unit":"Technical"},
    {"name":"B. T. Kayode","qualification":"HND Science Laboratory Technology (Chemistry/Biology), PGD Biochemistry","designation":"Technologist I","unit":"Technical"},
    {"name":"Mensah Kodjovi Peter","qualification":"HND Chemistry, OND SLT, NISLT, QMS","designation":"Technologist I","unit":"Technical"},
    {"name":"Ajayi Opeyemi Adesola","qualification":"HND Applied Chemistry, National Diploma, SSCE, NISLT","designation":"Technologist I","unit":"Technical"},
    {"name":"Scott Samson Temitayo","qualification":"OND, SSCE, DIDP","designation":"Technologist I","unit":"Technical"},
    {"name":"Oluade Oludare Abiola","qualification":"HND Chemistry, OND SLT","designation":"Technologist I","unit":"Technical"},
    {"name":"Arojojoye Adedamola Samuel","qualification":"B.Tech. Science Laboratory Technology, WAEC","designation":"Technologist I","unit":"Technical"},
    {"name":"G. T. Egundeyi","qualification":"ND Science Laboratory Technology, IST UK, B.Sc. Chemistry Education, M.Ed. Educational Administration","designation":"Senior Laboratory Supervisor","unit":"Technical"},
    {"name":"Soetan Afolabi Olalekan","qualification":"OND, SSCE, DIDP","designation":"Higher Technical Officer","unit":"Technical"},
    {"name":"Isioye Oluwatoyin Olabisi","qualification":"GCE/WAEC, Grade II Certificate","designation":"Senior Laboratory Attendant","unit":"Technical"},
    {"name":"Lawal Olanike Murat","qualification":"SSCE","designation":"Laboratory Attendant II","unit":"Technical"},
    {"name":"E. F. Gbadebo","qualification":"GCE, ND","designation":"Senior Laboratory Supervisor","unit":"Technical"},
    {"name":"O. C. Olajide","qualification":"B.Sc. Mathematics Education","designation":"Laboratory Assistant","unit":"Technical"},
    {"name":"Olawale Mujidat F.","qualification":"GCE","designation":"Administrative Assistant IV","unit":"Technical"},
]

administrative_staff = [
    {"name":"D. B. Udoh","qualification":"B.Sc. Lagos","designation":"Executive Officer","unit":"Administrative"},
    {"name":"O. A. Falodun","qualification":"M.Ed. Technology, B.Sc. Education","designation":"Personal Assistant I","unit":"Administrative"},
    {"name":"R. A. Adeyemi","qualification":"SSCE, Trade Test I, II & III (Driver & Mechanic)","designation":"Transport Supervisor","unit":"Administrative"},
    {"name":"G. Usenekong","qualification":"SSCE, Diploma in Desktop, Advanced Diploma in Computer Management","designation":"Administrative Assistant II","unit":"Administrative"},
    {"name":"Makanjuola Angelina Edileola","qualification":"SSCE","designation":"Office Assistant","unit":"Administrative"},
]

print(json.dumps({"lecturers": lecturers, "staff": technical_staff + administrative_staff}))
