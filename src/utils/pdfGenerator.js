/**
 * Lightweight, zero-dependency pure-JS PDF 1.4 generator.
 * Produces genuine, valid multi-page study note PDFs on the fly so students
 * can preview watermarked samples and download unlocked full notes in the demo
 * without exposing static private PDF files in /public.
 */

function toPdfAscii(text) {
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2022]/g, '*')
    .replace(/[\u20B9]/g, 'Rs. ')
    .replace(/[\u00D7]/g, 'x')
    .replace(/[\u00F7]/g, '/')
    .replace(/[\u2264]/g, '<=')
    .replace(/[\u2265]/g, '>=')
    .replace(/[\u2260]/g, '!=')
    .replace(/[\u03C0]/g, 'pi')
    .replace(/[\u03B8]/g, 'theta')
    .replace(/[\u03BB]/g, 'lambda')
    .replace(/[\u03BC]/g, 'mu')
    .replace(/[\u03A9]/g, 'Ohm')
    .replace(/[\u0394]/g, 'Delta ')
    .replace(/[\u03B5]/g, 'epsilon')
    .replace(/[\u2211]/g, 'Sum ')
    .replace(/[\u222B]/g, 'Int ')
    .replace(/[\u2192]/g, '->')
    .replace(/[^\x20-\x7E]/g, '');
}

function escapePdfStr(text) {
  return toPdfAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars = 76) {
  const words = toPdfAscii(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function buildPageStream(commands) {
  return commands.join('\n');
}

function rgbFill(r, g, b) {
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`;
}

function rgbStroke(r, g, b) {
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`;
}

function rectFill(x, y, w, h) {
  return `${x} ${y} ${w} ${h} re f`;
}

function rectStroke(x, y, w, h, lw = 0.75) {
  return `${lw} w ${x} ${y} ${w} ${h} re S`;
}

function drawText(font, size, x, y, text) {
  return `BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfStr(text)}) Tj ET`;
}

function drawRotatedWatermark(text) {
  return [
    'q',
    rgbFill(0.84, 0.87, 0.94),
    'BT /F2 42 Tf 0.809 0.588 -0.588 0.809 135 280 Tm',
    `(${escapePdfStr(text)}) Tj ET`,
    'Q',
  ].join('\n');
}

function addHeaderFooter(cmds, note, pageNum, totalPages, isSample, buyerName) {
  // Subtle top stripe
  cmds.push(rgbFill(0.118, 0.227, 0.541)); // #1E3A8A
  cmds.push(rectFill(0, 814, 595, 28));
  cmds.push(rgbFill(1, 1, 1));
  cmds.push(drawText('F2', 9, 44, 825, 'BRIGHTNOTES STUDY PORTAL'));
  cmds.push(
    drawText(
      'F1',
      9,
      390,
      825,
      isSample ? 'DEMO SAMPLE PREVIEW' : 'LICENSED COPY (DEMO)'
    )
  );

  // Page footer divider
  cmds.push(rgbStroke(0.85, 0.88, 0.93));
  cmds.push('0.6 w 44 46 m 551 46 l S');
  cmds.push(rgbFill(0.39, 0.45, 0.55));
  cmds.push(
    drawText(
      'F1',
      8.5,
      44,
      32,
      `${note.subject} | ${note.title.slice(0, 48)}`
    )
  );
  cmds.push(
    drawText(
      'F1',
      8.5,
      44,
      20,
      isSample
        ? 'Sample preview generated for demonstration. Purchase & verify to unlock full notes.'
        : `Demo licensed to: ${buyerName || 'Verified Student'} | Not for redistribution.`
    )
  );
  cmds.push(rgbFill(0.15, 0.23, 0.36));
  cmds.push(drawText('F2', 9, 495, 28, `Page ${pageNum} of ${totalPages}`));
}

function compilePdf(pageStreams) {
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  // Reserve 1: Catalog, 2: Pages
  const catalogId = addObj('');
  const pagesId = addObj('');
  const f1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const f2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const f3Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  const pageIds = [];
  for (const stream of pageStreams) {
    const contentId = addObj(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return new Blob([bytes], { type: 'application/pdf' });
}

/**
 * Generates either a 1-page watermarked sample preview PDF or a full multi-page
 * study notes PDF containing structured chapters, formulas, examples & checklist.
 */
export function generateStudyNotePdfBlob(note, options = {}) {
  const { isSample = true, buyerName = 'Student' } = options;
  const sections = note.previewContent || [
    {
      heading: '1. Core Overview & Fundamentals',
      body: note.description,
      formula: 'Concept -> Derivation -> Application -> Solved Example',
      bullets: [
        'Structured exam-ready notes written for fast revision.',
        'Covers high-weightage concepts and common mistakes.',
        'Prepared for BrightNotes demo workflow verification.',
      ],
    },
  ];

  const pageStreams = [];

  // Page 1: Cover + Summary + First section
  const buildCoverPage = (total) => {
    const cmds = [];
    if (isSample) cmds.push(drawRotatedWatermark('SAMPLE PREVIEW'));

    // Cover banner block
    cmds.push(rgbFill(0.933, 0.953, 1.0));
    cmds.push(rectFill(44, 622, 507, 152));
    cmds.push(rgbFill(0.145, 0.306, 0.859));
    cmds.push(rectFill(44, 622, 7, 152));

    cmds.push(rgbFill(0.145, 0.306, 0.859));
    cmds.push(drawText('F2', 10, 68, 748, `${note.subject.toUpperCase()}  |  ${(note.examLevel || 'STUDY NOTES').toUpperCase()}`));

    const titleLines = wrapText(note.title, 38).slice(0, 2);
    cmds.push(rgbFill(0.06, 0.09, 0.16));
    let ty = 716;
    for (const line of titleLines) {
      cmds.push(drawText('F2', 20, 68, ty, line));
      ty -= 26;
    }

    cmds.push(rgbFill(0.28, 0.33, 0.41));
    cmds.push(
      drawText(
        'F1',
        10.5,
        68,
        646,
        `By ${note.author || 'Prof. Ananya Sharma'}   |   ${note.pages} Pages   |   ${note.language || 'English'}   |   Edition ${note.edition || '2026-27'}`
      )
    );

    // Description block
    cmds.push(rgbFill(0.06, 0.09, 0.16));
    cmds.push(drawText('F2', 12, 44, 590, 'About These Notes'));
    cmds.push(rgbFill(0.28, 0.33, 0.41));
    let y = 570;
    for (const line of wrapText(note.description, 84).slice(0, 5)) {
      cmds.push(drawText('F1', 10.5, 44, y, line));
      y -= 15;
    }

    // Chapter table of contents box
    y = Math.min(y - 16, 488);
    cmds.push(rgbFill(0.973, 0.98, 0.988));
    cmds.push(rectFill(44, y - 135, 507, 145));
    cmds.push(rgbStroke(0.85, 0.88, 0.93));
    cmds.push(rectStroke(44, y - 135, 507, 145, 0.8));

    cmds.push(rgbFill(0.118, 0.227, 0.541));
    cmds.push(drawText('F2', 11.5, 62, y - 10, 'What Is Inside This PDF Pack'));
    let cy = y - 34;
    (note.chapters || ['Core Concepts', 'Key Formulas', 'Solved Examples', 'Practice Sheet']).slice(0, 5).forEach((ch, idx) => {
      cmds.push(rgbFill(0.145, 0.306, 0.859));
      cmds.push(drawText('F2', 10, 62, cy, `0${idx + 1}.`));
      cmds.push(rgbFill(0.12, 0.16, 0.23));
      cmds.push(drawText('F1', 10, 86, cy, ch.slice(0, 72)));
      cy -= 20;
    });

    // First concept preview box on cover
    const sec0 = sections[0];
    let by = y - 165;
    cmds.push(rgbFill(0.06, 0.09, 0.16));
    cmds.push(drawText('F2', 12.5, 44, by, sec0.heading));
    by -= 18;
    cmds.push(rgbFill(0.28, 0.33, 0.41));
    for (const line of wrapText(sec0.body, 84).slice(0, 4)) {
      cmds.push(drawText('F1', 10.2, 44, by, line));
      by -= 14.5;
    }
    if (sec0.formula) {
      by -= 6;
      cmds.push(rgbFill(1.0, 0.984, 0.922));
      cmds.push(rectFill(44, by - 28, 507, 36));
      cmds.push(rgbStroke(0.96, 0.78, 0.33));
      cmds.push(rectStroke(44, by - 28, 507, 36, 0.8));
      cmds.push(rgbFill(0.57, 0.25, 0.05));
      cmds.push(drawText('F3', 10.5, 58, by - 14, `KEY FORMULA:  ${sec0.formula}`));
      by -= 44;
    }

    if (isSample) {
      cmds.push(rgbFill(0.996, 0.949, 0.949));
      cmds.push(rectFill(44, 68, 507, 48));
      cmds.push(rgbStroke(0.94, 0.48, 0.48));
      cmds.push(rectStroke(44, 68, 507, 48, 0.9));
      cmds.push(rgbFill(0.6, 0.1, 0.1));
      cmds.push(drawText('F2', 10.5, 60, 96, 'END OF SAMPLE PREVIEW'));
      cmds.push(
        drawText(
          'F1',
          9.5,
          60,
          80,
          'Submit a demo payment and approve it from the Admin Panel to unlock the full multi-page PDF.'
        )
      );
    }

    addHeaderFooter(cmds, note, 1, total, isSample, buyerName);
    return buildPageStream(cmds);
  };

  if (isSample) {
    pageStreams.push(buildCoverPage(1));
    return compilePdf(pageStreams);
  }

  // Full licensed PDF: Cover + Section pages + Practice & Revision Sheet
  const fullPages = [];
  fullPages.push(buildCoverPage);

  sections.forEach((sec, idx) => {
    fullPages.push((total) => {
      const cmds = [];
      cmds.push(rgbFill(0.145, 0.306, 0.859));
      cmds.push(drawText('F2', 10, 44, 774, `CHAPTER MODULE ${idx + 1}`));
      cmds.push(rgbFill(0.06, 0.09, 0.16));
      cmds.push(drawText('F2', 17, 44, 750, sec.heading));
      cmds.push(rgbStroke(0.145, 0.306, 0.859));
      cmds.push('1.5 w 44 738 m 170 738 l S');

      let y = 710;
      cmds.push(rgbFill(0.2, 0.25, 0.33));
      for (const line of wrapText(sec.body, 82)) {
        cmds.push(drawText('F1', 10.8, 44, y, line));
        y -= 16;
      }

      if (sec.formula) {
        y -= 12;
        cmds.push(rgbFill(0.933, 0.953, 1.0));
        cmds.push(rectFill(44, y - 40, 507, 48));
        cmds.push(rgbFill(0.145, 0.306, 0.859));
        cmds.push(rectFill(44, y - 40, 5, 48));
        cmds.push(rgbFill(0.118, 0.227, 0.541));
        cmds.push(drawText('F2', 9, 60, y - 10, 'HIGH-YIELD FORMULA / RULE'));
        cmds.push(drawText('F3', 11.5, 60, y - 28, sec.formula));
        y -= 62;
      }

      if (sec.bullets && sec.bullets.length) {
        cmds.push(rgbFill(0.06, 0.09, 0.16));
        cmds.push(drawText('F2', 12, 44, y, 'Key Takeaways & Exam Points'));
        y -= 20;
        for (const bullet of sec.bullets) {
          const bLines = wrapText(bullet, 76);
          cmds.push(rgbFill(0.145, 0.306, 0.859));
          cmds.push(drawText('F2', 10.5, 50, y, '*'));
          cmds.push(rgbFill(0.2, 0.25, 0.33));
          for (const bl of bLines) {
            cmds.push(drawText('F1', 10.3, 64, y, bl));
            y -= 15;
          }
          y -= 5;
        }
      }

      if (sec.example) {
        y -= 12;
        cmds.push(rgbFill(0.973, 0.98, 0.988));
        cmds.push(rectFill(44, y - 96, 507, 108));
        cmds.push(rgbStroke(0.8, 0.85, 0.92));
        cmds.push(rectStroke(44, y - 96, 507, 108, 0.8));
        cmds.push(rgbFill(0.02, 0.59, 0.41));
        cmds.push(drawText('F2', 10, 60, y - 10, 'WORKED EXAMPLE'));
        let ey = y - 28;
        cmds.push(rgbFill(0.12, 0.16, 0.23));
        for (const el of wrapText(sec.example, 76).slice(0, 4)) {
          cmds.push(drawText('F1', 10, 60, ey, el));
          ey -= 15;
        }
      }

      addHeaderFooter(cmds, note, idx + 2, total, false, buyerName);
      return buildPageStream(cmds);
    });
  });

  // Final quick-revision page
  fullPages.push((total) => {
    const cmds = [];
    cmds.push(rgbFill(0.02, 0.59, 0.41));
    cmds.push(drawText('F2', 10, 44, 774, 'FINAL REVISION & PRACTICE'));
    cmds.push(rgbFill(0.06, 0.09, 0.16));
    cmds.push(drawText('F2', 18, 44, 748, 'Last-Minute Revision Checklist'));

    let y = 708;
    const checks = [
      'Review every highlighted formula box before attempting mock tests.',
      'Re-solve worked examples without looking at intermediate steps.',
      'Mark tough topics and revisit them 24 hours before the exam.',
      'Practice timed numerical / descriptive questions from previous years.',
      'Cross-verify units, edge cases, and exceptions mentioned in bullet notes.',
    ];
    for (const item of checks) {
      cmds.push(rgbStroke(0.145, 0.306, 0.859));
      cmds.push(rectStroke(48, y - 2, 11, 11, 1.0));
      cmds.push(rgbFill(0.2, 0.25, 0.33));
      cmds.push(drawText('F1', 10.5, 68, y, item));
      y -= 28;
    }

    y -= 22;
    cmds.push(rgbFill(0.933, 0.953, 1.0));
    cmds.push(rectFill(44, y - 82, 507, 94));
    cmds.push(rgbFill(0.118, 0.227, 0.541));
    cmds.push(drawText('F2', 12, 60, y - 16, 'Thank You For Learning With BrightNotes!'));
    cmds.push(rgbFill(0.2, 0.25, 0.33));
    cmds.push(
      drawText(
        'F1',
        10,
        60,
        y - 38,
        'This full PDF was generated inside the BrightNotes interactive demo after payment approval.'
      )
    );
    cmds.push(
      drawText(
        'F1',
        10,
        60,
        y - 54,
        'In production, files are stored privately in Cloudflare R2 and served via signed URLs.'
      )
    );
    cmds.push(
      drawText('F2', 10, 60, y - 72, `Unlocked For: ${buyerName}   |   Note ID: ${note.id}`)
    );

    addHeaderFooter(cmds, note, total, total, false, buyerName);
    return buildPageStream(cmds);
  });

  const total = fullPages.length;
  for (const builder of fullPages) {
    pageStreams.push(builder(total));
  }
  return compilePdf(pageStreams);
}
