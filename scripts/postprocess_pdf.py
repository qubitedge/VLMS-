import sys
import os
import re
import fitz  # PyMuPDF

def postprocess_pdf(input_pdf_path, output_pdf_path, course_title, bookmarks_json_path=None):
    if not os.path.exists(input_pdf_path):
        print(f"Error: {input_pdf_path} not found")
        sys.exit(1)

    doc = fitz.open(input_pdf_path)
    total_pages = len(doc)
    print(f"Postprocessing {total_pages} pages for: {course_title}")

    # Typography & Colors (Clean Academic Printing Palette)
    header_color = (0.25, 0.25, 0.25)
    footer_color = (0.35, 0.35, 0.35)
    line_color = (0.75, 0.78, 0.82)

    for page_num in range(len(doc)):
        # Skip Page 1 (Title / Cover Page)
        if page_num == 0:
            continue

        page = doc[page_num]
        rect = page.rect
        width = rect.width
        height = rect.height

        header_y = 32
        header_left = f"{course_title} — Laboratory Manual"
        header_right = "Curricular Coursebook"

        if len(header_left) > 52:
            header_left = header_left[:49] + "..."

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
        footer_center = "Academic Laboratory Guide"
        page_str = f"Page {page_num + 1} of {total_pages}"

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

    # Build hierarchical Table of Contents (Bookmarks / Outlines)
    toc = [
        [1, "Title Page", 1],
        [1, "Preface & Laboratory Guidelines", 2],
        [1, "Table of Contents", 3]
    ]

    p1_found = False
    p2_found = False
    p3_found = False

    seen_weeks = set()
    seen_exps = set()

    for pno in range(len(doc)):
        p_num = pno + 1
        text = doc[pno].get_text()

        if not p1_found and "PART I" in text and "Curricular Syllabus" in text:
            toc.append([1, "Part I: Curricular Syllabus & Academic Framework", p_num])
            p1_found = True

        if not p2_found and "PART II" in text and "Laboratory Handbook" in text:
            toc.append([1, "Part II: Laboratory Handbook & Theoretical Guide", p_num])
            p2_found = True

        if not p3_found and "PART III" in text and "Detailed Laboratory Exercises" in text:
            toc.append([1, "Part III: Detailed Laboratory Exercises", p_num])
            p3_found = True

        block_matches = re.findall(r'((?:WEEK|MODULE|UNIT)\s+\d+:\s+[^\n]+)', text)
        for bm in block_matches:
            clean_bm = " ".join(bm.split())
            if clean_bm not in seen_weeks:
                seen_weeks.add(clean_bm)
                toc.append([2, clean_bm, p_num])

        exp_matches = re.findall(r'(Experiment\s+\d+\s*•\s*[^\n]+)', text)
        for em in exp_matches:
            clean_em = " ".join(em.split())
            if clean_em not in seen_exps:
                seen_exps.add(clean_em)
                toc.append([3, clean_em, p_num])

    clean_toc = []
    curr_lvl = 0
    for row in toc:
        lvl, title, p_num = row
        if lvl > curr_lvl + 1:
            lvl = curr_lvl + 1
        clean_toc.append([lvl, title, p_num])
        curr_lvl = lvl

    try:
        doc.set_toc(clean_toc)
        print(f"Embedded {len(clean_toc)} hierarchical bookmarks into PDF outline.")
    except Exception as e:
        print("Warning: Failed to set bookmarks:", e)

    doc.save(output_pdf_path)
    doc.close()
    print(f"Successfully generated final publication PDF: {output_pdf_path}")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python postprocess_pdf.py <input.pdf> <output.pdf> <course_title> [bookmarks.json]")
        sys.exit(1)
    
    in_pdf = sys.argv[1]
    out_pdf = sys.argv[2]
    title = sys.argv[3]
    bm = sys.argv[4] if len(sys.argv) > 4 else None
    postprocess_pdf(in_pdf, out_pdf, title, bm)
