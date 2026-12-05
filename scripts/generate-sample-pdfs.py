"""Generate demo SkillKwiz sample PDFs in public/downloads/."""

from pathlib import Path
import textwrap
import zlib
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / "public" / "downloads"
LOGO_PATH = ROOT / "public" / "images" / "logo.png"

PAGE_W = 595.28  # A4 width in pt
PAGE_H = 841.89  # A4 height in pt
MARGIN_X = 56.0
CONTENT_W = PAGE_W - 2 * MARGIN_X

BLUE_DARK = (0.0, 65 / 255, 141 / 255)      # #00418d
BLUE_MED = (51 / 255, 95 / 255, 146 / 255)  # #335f92
BLUE_TINT = (238 / 255, 246 / 255, 1.0)     # #eef6ff
PINK = (247 / 255, 62 / 255, 93 / 255)      # #f73e5d
TEXT_DARK = (39 / 255, 39 / 255, 39 / 255)  # #272727
TEXT_MUTED = (107 / 255, 114 / 255, 128 / 255)
BORDER_GRAY = (210 / 255, 218 / 255, 230 / 255)


def pdf_escape(text: str) -> str:
    return (
        text.replace("\\", "\\\\")
        .replace("(", "\\(")
        .replace(")", "\\)")
    )


def load_logo_rgb_stream() -> tuple[int, int, bytes]:
    with Image.open(LOGO_PATH) as img:
        rgba = img.convert("RGBA")
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[3])
        return bg.width, bg.height, zlib.compress(bg.tobytes(), level=9)


def draw_text(
    cmds: list[str],
    x: float,
    y: float,
    text: str,
    font: str = "F1",
    size: float = 11.0,
    color: tuple[float, float, float] = TEXT_DARK,
) -> None:
    r, g, b = color
    cmds.append(
        f"BT /{font} {size:.2f} Tf {r:.4f} {g:.4f} {b:.4f} rg "
        f"1 0 0 1 {x:.2f} {y:.2f} Tm ({pdf_escape(text)}) Tj ET"
    )


def draw_rect(
    cmds: list[str],
    x: float,
    y: float,
    w: float,
    h: float,
    fill: tuple[float, float, float] | None = None,
    stroke: tuple[float, float, float] | None = None,
    line_width: float = 0.75,
) -> None:
    if fill is not None and stroke is not None:
        fr, fg, fb = fill
        sr, sg, sb = stroke
        cmds.append(
            f"{line_width:.2f} w {fr:.4f} {fg:.4f} {fb:.4f} rg "
            f"{sr:.4f} {sg:.4f} {sb:.4f} RG {x:.2f} {y:.2f} {w:.2f} {h:.2f} re B"
        )
    elif fill is not None:
        fr, fg, fb = fill
        cmds.append(
            f"{fr:.4f} {fg:.4f} {fb:.4f} rg {x:.2f} {y:.2f} {w:.2f} {h:.2f} re f"
        )
    elif stroke is not None:
        sr, sg, sb = stroke
        cmds.append(
            f"{line_width:.2f} w {sr:.4f} {sg:.4f} {sb:.4f} RG "
            f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re S"
        )


def draw_header_and_footer(cmds: list[str], doc_tag: str) -> float:
    # Top accent bar
    draw_rect(cmds, 0, PAGE_H - 8, PAGE_W * 0.72, 8, fill=BLUE_DARK)
    draw_rect(cmds, PAGE_W * 0.72, PAGE_H - 8, PAGE_W * 0.28, 8, fill=PINK)

    # Logo image + SkillKwiz wordmark
    logo_y = PAGE_H - 76
    logo_h = 34.0
    logo_w = 34.7
    cmds.append(f"q {logo_w:.2f} 0 0 {logo_h:.2f} {MARGIN_X:.2f} {logo_y:.2f} cm /Im1 Do Q")
    draw_text(cmds, MARGIN_X + logo_w + 10, logo_y + 11, "Skill", font="F2", size=18, color=BLUE_DARK)
    draw_text(cmds, MARGIN_X + logo_w + 48, logo_y + 11, "Kwiz", font="F2", size=18, color=PINK)
    draw_text(cmds, PAGE_W - MARGIN_X - 96, logo_y + 14, doc_tag, font="F1", size=9.5, color=TEXT_MUTED)

    # Divider under header
    divider_y = logo_y - 12
    draw_rect(cmds, MARGIN_X, divider_y, CONTENT_W, 1.0, fill=BORDER_GRAY)

    # Footer divider and note
    footer_y = 48.0
    draw_rect(cmds, MARGIN_X, footer_y + 16, CONTENT_W, 0.75, fill=BORDER_GRAY)
    draw_text(
        cmds,
        MARGIN_X,
        footer_y,
        "Demo file - for presentation purposes only.",
        font="F1",
        size=9.5,
        color=TEXT_MUTED,
    )
    return divider_y - 36


def build_pdf(
    output_path: Path,
    content_cmds: list[str],
    logo_w: int,
    logo_h: int,
    logo_compressed: bytes,
) -> None:
    stream_bytes = "\n".join(content_cmds).encode("latin-1")
    compressed_content = zlib.compress(stream_bytes, level=9)

    objects: list[bytes] = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {PAGE_W:.2f} {PAGE_H:.2f}] "
            f"/Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> "
            f"/XObject << /Im1 7 0 R >> >> /Contents 8 0 R >>"
        ).encode("ascii"),
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>",
        (
            f"<< /Type /XObject /Subtype /Image /Width {logo_w} /Height {logo_h} "
            f"/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode "
            f"/Length {len(logo_compressed)} >>\nstream\n".encode("ascii")
            + logo_compressed
            + b"\nendstream"
        ),
        (
            f"<< /Length {len(compressed_content)} /Filter /FlateDecode >>\nstream\n".encode("ascii")
            + compressed_content
            + b"\nendstream"
        ),
    ]

    buf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets: list[int] = [0]
    for idx, obj in enumerate(objects, start=1):
        offsets.append(len(buf))
        buf.extend(f"{idx} 0 obj\n".encode("ascii"))
        buf.extend(obj)
        buf.extend(b"\nendobj\n")

    xref_pos = len(buf)
    buf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    buf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        buf.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    buf.extend(
        (
            f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
            f"startxref\n{xref_pos}\n%%EOF\n"
        ).encode("ascii")
    )
    output_path.write_bytes(buf)


def generate_article_pdf(logo_w: int, logo_h: int, logo_compressed: bytes) -> None:
    cmds: list[str] = []
    y = draw_header_and_footer(cmds, "SAMPLE ARTICLE")

    draw_text(cmds, MARGIN_X, y, "SkillKwiz Sample Article", font="F2", size=22, color=BLUE_DARK)
    y -= 24
    draw_text(
        cmds,
        MARGIN_X,
        y,
        "Continuous Upskilling and Verified Skill Assessment in Modern Hiring",
        font="F3",
        size=12.5,
        color=BLUE_MED,
    )
    y -= 30

    paragraphs = [
        "Organizations increasingly rely on verified skill benchmarks rather than resumes alone to evaluate technical and professional readiness. Structured assessments help teams identify current capabilities and focus training efforts where they deliver measurable growth.",
        "Continuous upskilling enables professionals to adapt to evolving tools, frameworks, and workplace workflows. When learning initiatives are paired with objective skill validation, individuals gain clear milestones and employers gain reliable data for workforce planning.",
        "Modern assessment environments emphasize consistency, fairness, and real-world problem solving. Combining scenario-based exercises with transparent scoring gives both candidates and hiring managers confidence in every evaluation outcome.",
        "This downloadable PDF illustrates how SkillKwiz sample reading materials can be shared with visitors across the blog section during product walkthroughs and front-end demonstrations.",
    ]

    for para in paragraphs:
        lines = textwrap.wrap(para, width=84)
        for line in lines:
            draw_text(cmds, MARGIN_X, y, line, font="F1", size=11, color=TEXT_DARK)
            y -= 17
        y -= 12

    build_pdf(
        DOWNLOADS_DIR / "SkillKwiz-Sample-Article.pdf",
        cmds,
        logo_w,
        logo_h,
        logo_compressed,
    )


def generate_report_pdf(logo_w: int, logo_h: int, logo_compressed: bytes) -> None:
    cmds: list[str] = []
    y = draw_header_and_footer(cmds, "SAMPLE REPORT")

    draw_text(
        cmds,
        MARGIN_X,
        y,
        "SkillKwiz Sample Assessment Report",
        font="F2",
        size=22,
        color=BLUE_DARK,
    )
    y -= 24
    draw_text(
        cmds,
        MARGIN_X,
        y,
        "Standardized Candidate Skill Evaluation Summary (Sample Demo Data)",
        font="F3",
        size=12,
        color=BLUE_MED,
    )
    y -= 28

    # Assessment metrics table
    col1_w = 210.0
    col2_w = CONTENT_W - col1_w
    row_h = 30.0

    # Table header
    draw_rect(cmds, MARGIN_X, y - row_h, CONTENT_W, row_h, fill=BLUE_DARK, stroke=BLUE_DARK)
    draw_text(cmds, MARGIN_X + 14, y - 20, "Assessment Field", font="F2", size=11, color=(1.0, 1.0, 1.0))
    draw_text(cmds, MARGIN_X + col1_w + 14, y - 20, "Result", font="F2", size=11, color=(1.0, 1.0, 1.0))
    y -= row_h

    rows = [
        ("Candidate", "Sample Candidate"),
        ("Skill", "Sample Skill"),
        ("Score", "85"),
        ("Percentile", "90"),
    ]

    for idx, (label, value) in enumerate(rows):
        fill = BLUE_TINT if idx % 2 == 1 else (1.0, 1.0, 1.0)
        draw_rect(cmds, MARGIN_X, y - row_h, col1_w, row_h, fill=fill, stroke=BORDER_GRAY)
        draw_rect(cmds, MARGIN_X + col1_w, y - row_h, col2_w, row_h, fill=fill, stroke=BORDER_GRAY)
        draw_text(cmds, MARGIN_X + 14, y - 20, label, font="F2", size=11, color=TEXT_DARK)
        draw_text(cmds, MARGIN_X + col1_w + 14, y - 20, value, font="F1", size=11, color=TEXT_DARK)
        y -= row_h

    y -= 28
    draw_text(cmds, MARGIN_X, y, "Executive Summary", font="F2", size=13, color=BLUE_DARK)
    y -= 20

    summary = (
        "Sample Candidate achieved an overall assessment score of 85 and placed in the "
        "90th percentile for Sample Skill. Results reflect consistent accuracy across "
        "practical problem-solving exercises completed in a standardized demo evaluation."
    )
    for line in textwrap.wrap(summary, width=84):
        draw_text(cmds, MARGIN_X, y, line, font="F1", size=11, color=TEXT_DARK)
        y -= 17

    build_pdf(
        DOWNLOADS_DIR / "SkillKwiz-Sample-Report.pdf",
        cmds,
        logo_w,
        logo_h,
        logo_compressed,
    )


def main() -> None:
    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
    logo_w, logo_h, logo_compressed = load_logo_rgb_stream()
    generate_article_pdf(logo_w, logo_h, logo_compressed)
    generate_report_pdf(logo_w, logo_h, logo_compressed)
    for name in ("SkillKwiz-Sample-Article.pdf", "SkillKwiz-Sample-Report.pdf"):
        path = DOWNLOADS_DIR / name
        print(f"{name}: {path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
