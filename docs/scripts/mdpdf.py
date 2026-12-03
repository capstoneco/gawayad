from markdown_pdf import MarkdownPdf, Section

with open("../gawa-yad-us.md", "r", encoding="utf-8") as f:
    md_text = f.read()

pdf = MarkdownPdf(toc_level=2)
pdf.add_section(Section(md_text))
pdf.save("output.pdf")
