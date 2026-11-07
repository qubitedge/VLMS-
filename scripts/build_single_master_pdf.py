import os
import re
import fitz  # PyMuPDF

SUBJECT_ORDER = [
  # Core Programming
  ("c-programming", "C Programming"),
  ("python", "Python Programming"),
  ("java", "Java Programming"),
  # Data Structures & Databases
  ("data-structures-using-c-programming", "Data Structures using C Programming"),
  ("advanced-data-structures", "Advanced Data Structures Lab"),
  ("dbms", "Database Management Systems Lab"),
  # Quantum & Foundational Sciences
  ("foundations-of-quantum-computing", "Foundations of Quantum Computing"),
  ("quantum-computing-using-qiskit-lab", "Quantum Computing using Qiskit Lab"),
  ("mathematics-for-emerging-technologies", "Mathematics for Emerging Technologies"),
  ("classical-mechanics-and-electromagnetism", "Classical Mechanics and Electromagnetism"),
  ("computer-architecture-and-digital-logic", "Computer Architecture and Digital Logic"),
  # AI & Advanced Computing
  ("llms", "Large Language Models"),
  ("ai-tools", "AI Tools Lab"),
  ("machine-learning", "Machine Learning Lab"),
  ("iot", "IoT Virtual Lab"),
  # Data Visualization
  ("data-visualization-foundations", "Data Visualization Foundations"),
  ("data-visualization-with-pandas", "Data Visualization with Pandas"),
  ("data-visualization-with-matplotlib", "Data Visualization with Matplotlib"),
  ("data-visualization-with-seaborn-plotly", "Data Visualization with Seaborn & Plotly"),
]

def build_master_pdf():
    books_dir = os.path.join(os.getcwd(), "generated_books")
    master_cover_path = os.path.join(books_dir, "master_cover_and_toc_raw.pdf")
    output_pdf_path = os.path.join(books_dir, "Complete_Laboratory_Manual_Compendium.pdf")
    public_dest_path = os.path.join(os.getcwd(), "public", "books", "Complete_Laboratory_Manual_Compendium.pdf")

    # Also keep compatibility with the old filename
    old_public_dest = os.path.join(os.getcwd(), "public", "books", "VLMS_Complete_All_Subjects_Laboratory_Compendium.pdf")

    if not os.path.exists(master_cover_path):
        print(f"Error: {master_cover_path} not found.")
        return

    print("Opening Master Title Page & Table of Contents...")
    master_doc = fitz.open(master_cover_path)
    cover_pages_count = len(master_doc)
    print(f"Cover pages: {cover_pages_count}")

    subject_ranges = []
    subject_bookmarks = []

    vol_idx = 0
    for sub_id, sub_title in SUBJECT_ORDER:
        vol_idx += 1
        raw_path = os.path.join(books_dir, f"{sub_id}_raw.pdf")
        if not os.path.exists(raw_path):
            print(f"Warning: {raw_path} not found, skipping...")
            continue

        sub_doc = fitz.open(raw_path)
        sub_len = len(sub_doc)
        start_pno = len(master_doc) + 1
        end_pno = start_pno + sub_len - 1

        print(f"Volume {vol_idx}: '{sub_title}' -> Pages {start_pno} to {end_pno} ({sub_len} pages)")

        vol_bms = [
            (1, f"Volume {vol_idx}: {sub_title}", start_pno)
        ]

        p1_found = False
        p2_found = False
        p3_found = False
        seen_weeks = set()
        seen_exps = set()

        for p_idx in range(sub_len):
            current_abs_page = start_pno + p_idx
            text = sub_doc[p_idx].get_text()

            if not p1_found and "PART I" in text and "Curricular Syllabus" in text:
                vol_bms.append((2, "Part I: Curricular Syllabus & Academic Framework", current_abs_page))
                p1_found = True

            if not p2_found and "PART II" in text and "Laboratory Handbook" in text:
                vol_bms.append((2, "Part II: Laboratory Handbook & Theoretical Guide", current_abs_page))
                p2_found = True

            if not p3_found and "PART III" in text and "Detailed Laboratory Exercises" in text:
                vol_bms.append((2, "Part III: Detailed Laboratory Exercises", current_abs_page))
                p3_found = True

            block_matches = re.findall(r'((?:WEEK|MODULE|UNIT)\s+\d+:\s+[^\n]+)', text)
            for bm in block_matches:
                clean_bm = " ".join(bm.split())
                if clean_bm not in seen_weeks:
                    seen_weeks.add(clean_bm)
                    vol_bms.append((3, clean_bm, current_abs_page))

            exp_matches = re.findall(r'(Experiment\s+\d+\s*•\s*[^\n]+)', text)
            for em in exp_matches:
                clean_em = " ".join(em.split())
                if clean_em not in seen_exps:
                    seen_exps.add(clean_em)
                    vol_bms.append((4, clean_em, current_abs_page))

        subject_ranges.append({
            "vol": vol_idx,
            "id": sub_id,
            "title": sub_title,
            "start": start_pno,
            "end": end_pno
        })
        subject_bookmarks.extend(vol_bms)

        master_doc.insert_pdf(sub_doc)
        sub_doc.close()

    total_pages = len(master_doc)
    print(f"\nTotal Compendium Pages: {total_pages}")

    # Typography & Colors (Classic Academic Printing Palette)
    header_color = (0.25, 0.25, 0.25)
    footer_color = (0.35, 0.35, 0.35)
    line_color = (0.75, 0.78, 0.82)

    print("Stamping running headers and continuous footers across all pages...")
    for p_idx in range(total_pages):
        page_num = p_idx + 1

        # Skip Page 1 (Grand Title Page)
        if page_num == 1:
            continue

        page = master_doc[p_idx]
        rect = page.rect
        width = rect.width
        height = rect.height

        if page_num <= cover_pages_count:
            header_left = "Master Directory & Table of Contents"
            header_right = "Laboratory Manual Compendium"
        else:
            matched_sub = None
            for s in subject_ranges:
                if s["start"] <= page_num <= s["end"]:
                    matched_sub = s
                    break
            
            if matched_sub:
                sub_title_clean = matched_sub['title']
                if len(sub_title_clean) > 42:
                    sub_title_clean = sub_title_clean[:39] + "..."
                header_left = f"Volume {matched_sub['vol']}: {sub_title_clean}"
                header_right = "Laboratory Coursebook"
            else:
                header_left = "Laboratory Coursebook"
                header_right = "Academic Edition"

        header_y = 32
        page.insert_text(
            fitz.Point(36, header_y),
            header_left,
            fontsize=8,
            fontname="tiit",  # Times-Italic
            color=header_color
        )

        right_width = fitz.get_text_length(header_right, fontname="tiro", fontsize=8)
        page.insert_text(
            fitz.Point(width - 36 - right_width, header_y),
            header_right,
            fontsize=8,
            fontname="tiro",  # Times-Roman
            color=header_color
        )

        page.draw_line(
            fitz.Point(36, header_y + 5),
            fitz.Point(width - 36, header_y + 5),
            color=line_color,
            width=0.4
        )

        footer_y = height - 28
        footer_left = "Department of Computer Science & Engineering"
        footer_center = "Academic Laboratory Compendium"
        page_str = f"Page {page_num} of {total_pages}"

        page.draw_line(
            fitz.Point(36, footer_y - 10),
            fitz.Point(width - 36, footer_y - 10),
            color=line_color,
            width=0.4
        )

        page.insert_text(
            fitz.Point(36, footer_y),
            footer_left,
            fontsize=8,
            fontname="tiro",
            color=footer_color
        )

        center_width = fitz.get_text_length(footer_center, fontname="tiit", fontsize=8)
        page.insert_text(
            fitz.Point((width - center_width) / 2, footer_y),
            footer_center,
            fontsize=8,
            fontname="tiit",
            color=footer_color
        )

        page_str_width = fitz.get_text_length(page_str, fontname="tiro", fontsize=8)
        page.insert_text(
            fitz.Point(width - 36 - page_str_width, footer_y),
            page_str,
            fontsize=8,
            fontname="tiro",
            color=header_color
        )

    master_toc = [
        [1, "Title Page", 1],
        [1, "Master Directory & Table of Contents", 2]
    ]

    curr_lvl = 1
    for lvl, title, p_num in subject_bookmarks:
        target_lvl = lvl
        if target_lvl > curr_lvl + 1:
            target_lvl = curr_lvl + 1
        master_toc.append([target_lvl, title, p_num])
        curr_lvl = target_lvl

    print(f"Injecting {len(master_toc)} master bookmarks into PDF...")
    try:
        master_doc.set_toc(master_toc)
        print("Master bookmarks outline tree created successfully!")
    except Exception as e:
        print("Warning: Failed to set bookmarks:", e)

    print(f"Saving Master Compendium PDF to: {output_pdf_path} ...")
    master_doc.save(output_pdf_path, garbage=3, deflate=True)
    master_doc.close()

    import shutil
    shutil.copyfile(output_pdf_path, public_dest_path)
    shutil.copyfile(output_pdf_path, old_public_dest)
    file_size_mb = os.path.getsize(output_pdf_path) / (1024 * 1024)
    print(f"\n==================================================================")
    print(f"SUCCESS! MASTER COMPENDIUM PDF CREATED:")
    print(f"Path: {output_pdf_path}")
    print(f"Public Link: {public_dest_path}")
    print(f"Total Pages: {total_pages}")
    print(f"File Size: {file_size_mb:.2f} MB")
    print(f"==================================================================\n")

if __name__ == "__main__":
    build_master_pdf()
