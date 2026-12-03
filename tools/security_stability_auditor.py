#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
أداة الفحص الأمني والهيكلي الشامل لمشروع شات النخبة VIP
تفحص كل ملف وسطر في المشروع وتولّد تقريراً تفصيلياً ضخماً (MD / DOC / JSON)
"""

import os
import re
import json
import html
from datetime import datetime
from pathlib import Path

PROJECT_ROOT = Path("/home/mina/Desktop/elite-chat")
OUTPUT_DIR = PROJECT_ROOT / "audit_reports"

IGNORE_DIRS = {".git", "node_modules", "audit_reports", "__pycache__", ".vercel"}
TARGET_EXTS = {".js", ".html", ".json", ".md"}

# قواعد الفحص الأمني والهيكلي
RULES = [
    {
        "id": "SEC-XSS-INNERHTML",
        "severity": "HIGH",
        "category": "الأمان والواجهات (XSS)",
        "title": "إسناد مباشر إلى innerHTML قد يسمح بحقن HTML/Scripts إذا احتوى على بيانات مستخدم",
        "pattern": re.compile(r"\.innerHTML\s*="),
        "fix": "تأكد من تعقيم النصوص عبر escapeHtml أو استخدام textContent / createElement عند عرض مدخلات أو أسماء أعضاء."
    },
    {
        "id": "SEC-EVAL-DYNAMIC",
        "severity": "CRITICAL",
        "category": "تنفيذ كود ديناميكي",
        "title": "استخدام eval أو new Function يمثل خطراً أمنياً عالياً",
        "pattern": re.compile(r"\b(eval|new\s+Function)\b"),
        "fix": "استبدل التنفيذ الديناميكي بدوال صريحة أو خرائط أوامر (Command Map) محددة."
    },
    {
        "id": "AUTH-WINDOW-TRUST",
        "severity": "HIGH",
        "category": "التحقق من الصلاحيات",
        "title": "الاعتماد على window.currentUserProfile أو رتبة العميل دون تحقق إضافي",
        "pattern": re.compile(r"window\.currentUserProfile|\.rank\b"),
        "fix": "تحقق من هوية المستخدم الفعلية (UID / Auth) ورتبته في قاعدة البيانات قبل تنفيذ أي إجراء حساس."
    },
    {
        "id": "DB-WRITE-OPEN",
        "severity": "MEDIUM",
        "category": "كتابة قاعدة البيانات",
        "title": "عملية كتابة أو حذف مباشرة في Firebase (.set / .update / .remove / .push)",
        "pattern": re.compile(r"\.(set|update|remove|push)\s*\("),
        "fix": "تأكد من حماية المسار بقواعد Firebase Database Rules ومن وجود تحقق صلاحيات قبل الكتابة."
    },
    {
        "id": "RTDB-LISTENER-LEAK",
        "severity": "MEDIUM",
        "category": "استقرار وأداء المستمعات",
        "title": "تسجيل مستمع حي (.on) قد يتكرر أو يستهلك ذاكرة إذا لم يُدار بحذر",
        "pattern": re.compile(r"\.on\s*\(\s*['\"](value|child_added|child_changed|child_removed)['\"]"),
        "fix": "تأكد من عدم استدعاء الدالة داخل حلقات متكررة، واستخدم .once() للبيانات التي لا تحتاج بثاً مستمراً."
    },
    {
        "id": "PERF-INTERVAL-LOOP",
        "severity": "MEDIUM",
        "category": "الأداء والتهنيج",
        "title": "حلقة setInterval أو setTimeout متكررة قد تسبب بطئاً أو تداخل واجهات",
        "pattern": re.compile(r"\bsetInterval\s*\("),
        "fix": "فضّل Event Delegation أو MutationObserver المحدود على setInterval كلما أمكن."
    },
    {
        "id": "MOD-BYPASS-RISK",
        "severity": "HIGH",
        "category": "العقوبات والصيانة",
        "title": "منطق مرتبط بالصيانة أو الحظر أو الكتم أو الطرد",
        "pattern": re.compile(r"(maintenanceMode|banned_users|muted_users|kicked_users|isBanned)"),
        "fix": "راجع شروط التحقق وانتهاء المدة (expiresAt) وحماية الواجهة عند إعادة التحميل أو تغيير الجلسة."
    }
]


def collect_files(root: Path):
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]
        for fname in sorted(filenames):
            p = Path(dirpath) / fname
            if p.suffix.lower() in TARGET_EXTS:
                files.append(p)
    return files


def extract_symbols(content: str, ext: str):
    functions = []
    globals_assigned = []
    if ext == ".js":
        for m in re.finditer(r"\bfunction\s+([A-Za-z0-9_$]+)\s*\(", content):
            functions.append(m.group(1))
        for m in re.finditer(r"\b(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?\(", content):
            functions.append(m.group(1))
        for m in re.finditer(r"\bwindow\.([A-Za-z0-9_$]+)\s*=", content):
            globals_assigned.append(f"window.{m.group(1)}")
    return sorted(set(functions)), sorted(set(globals_assigned))


def scan_file(filepath: Path, root: Path):
    rel_path = str(filepath.relative_to(root))
    try:
        raw = filepath.read_text(encoding="utf-8", errors="replace")
    except Exception as exc:
        return {
            "file": rel_path,
            "error": str(exc),
            "lines": 0,
            "functions": [],
            "globals": [],
            "findings": []
        }

    lines = raw.splitlines()
    funcs, globs = extract_symbols(raw, filepath.suffix.lower())
    findings = []

    for idx, line in enumerate(lines, start=1):
        stripped = line.strip()
        for rule in RULES:
            if rule["pattern"].search(line):
                # تصفية الحالات الروتينية الواضحة لتقليل الضوضاء
                if rule["id"] == "SEC-XSS-INNERHTML":
                    if ".innerHTML = ''" in stripped or ".innerHTML = \"\"" in stripped:
                        continue
                    if "ccSafeEscapeHtml(" in stripped or "ccEscapeHtml(" in stripped or "escapeHTML(" in stripped or "escapeHtml(" in stripped:
                        continue
                if rule["id"] == "AUTH-WINDOW-TRUST" and "window.RANK_MODULES" in stripped:
                    continue
                start_i = max(0, idx - 3)
                end_i = min(len(lines), idx + 3)
                snippet = "\n".join(
                    f"{'>>' if (i + 1) == idx else '  '} {i + 1:4d} | {lines[i]}"
                    for i in range(start_i, end_i)
                )
                findings.append({
                    "rule_id": rule["id"],
                    "severity": rule["severity"],
                    "category": rule["category"],
                    "title": rule["title"],
                    "fix": rule["fix"],
                    "line": idx,
                    "code_line": line.strip(),
                    "snippet": snippet
                })

    return {
        "file": rel_path,
        "lines": len(lines),
        "functions": funcs,
        "globals": globs,
        "findings": findings
    }


def build_reports(results):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    readable_ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    total_files = len(results)
    total_lines = sum(r["lines"] for r in results)
    all_findings = []
    for r in results:
        for f in r["findings"]:
            item = dict(f)
            item["file"] = r["file"]
            all_findings.append(item)

    # رصد الدوال العامة المكررة عبر الملفات
    global_map = {}
    for r in results:
        for g in r["globals"]:
            global_map.setdefault(g, []).append(r["file"])
    duplicate_globals = {k: v for k, v in global_map.items() if len(v) > 1}

    sev_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    for f in all_findings:
        sev_counts[f["severity"]] = sev_counts.get(f["severity"], 0) + 1

    # تقسيم التقرير إلى صفحات تقديرية (حوالي 45 سطراً في كل صفحة منطقية) لضمان وضوح القراءة حتى لو بلغ مئات الصفحات
    lines_per_page = 45
    md_lines = [
        f"# تقرير الفحص الشامل لنقاط الضعف والاستقرار — شات النخبة VIP",
        f"- **تاريخ الفحص:** {readable_ts}",
        f"- **إجمالي الملفات المفحوصة:** {total_files}",
        f"- **إجمالي الأسطر المفحوصة:** {total_lines}",
        f"- **إجمالي النتائج المرصودة:** {len(all_findings)} (CRITICAL: {sev_counts['CRITICAL']} | HIGH: {sev_counts['HIGH']} | MEDIUM: {sev_counts['MEDIUM']})",
        f"- **رموز عامة (`window.*`) معرفة في أكثر من ملف:** {len(duplicate_globals)}",
        "",
        "## أولاً: تعارضات الرموز العامة (`window.*`) المكررة عبر الملفات",
    ]

    if duplicate_globals:
        for sym, flist in sorted(duplicate_globals.items()):
            md_lines.append(f"- `{sym}` معرّف في: {', '.join(flist)}")
    else:
        md_lines.append("- لا توجد رموز عامة مكررة.")

    md_lines.append("\n## ثانياً: الفحص التفصيلي ملفاً بملف وسطر بسطر")

    for r in results:
        md_lines.append(f"\n### ملف: `{r['file']}` ({r['lines']} سطر | {len(r['findings'])} نتيجة)")
        if r["functions"]:
            md_lines.append(f"- **الدوال المكتشفة:** {', '.join(f'`{fn}`' for fn in r['functions'][:30])}")
        if not r["findings"]:
            md_lines.append("- لم تُرصد نقاط مطابقة لقواعد الفحص في هذا الملف.")
            continue

        for idx_f, f in enumerate(r["findings"], start=1):
            md_lines.append(
                f"\n#### [{idx_f}] `{f['rule_id']}` — مستوى الخطورة: **{f['severity']}** — السطر **{f['line']}**\n"
                f"- **الفئة:** {f['category']}\n"
                f"- **الوصف:** {f['title']}\n"
                f"- **التوصية:** {f['fix']}\n"
                f"```text\n{f['snippet']}\n```"
            )

    # ترقيم الصفحات المنطقية داخل ملف التقرير الضخم
    paged_output = []
    page_num = 1
    for i in range(0, len(md_lines), lines_per_page):
        chunk = "\n".join(md_lines[i:i + lines_per_page])
        paged_output.append(f"<!-- PAGE {page_num} -->\n### صفحة {page_num}\n\n{chunk}\n")
        page_num += 1

    md_path = OUTPUT_DIR / f"full_audit_report_{ts}.md"
    md_text = "\n".join(paged_output)
    md_path.write_text(md_text, encoding="utf-8")

    # حفظ ملف JSON مهيكلاً للذكاء الاصطناعي
    json_path = OUTPUT_DIR / f"full_audit_report_{ts}.json"
    payload = {
        "generated_at": readable_ts,
        "summary": {
            "total_files": total_files,
            "total_lines": total_lines,
            "total_findings": len(all_findings),
            "severity_counts": sev_counts,
            "estimated_pages": page_num - 1,
            "duplicate_globals": duplicate_globals
        },
        "files": results
    }
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    # حفظ نسخة Word (.doc) قابلة للفتح المباشر
    doc_path = OUTPUT_DIR / f"full_audit_report_{ts}.doc"
    html_body = [
        "<!DOCTYPE html><html lang='ar' dir='rtl'><head><meta charset='utf-8'>",
        "<style>body{font-family:Cairo,Tahoma,sans-serif;direction:rtl;line-height:1.6;padding:20px;}",
        "pre{background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;direction:ltr;text-align:left;font-size:11px;white-space:pre-wrap;}</style></head><body>",
        f"<h1>تقرير الفحص الشامل لنقاط الضعف والاستقرار ({readable_ts})</h1>",
        f"<p>الملفات: {total_files} | الأسطر: {total_lines} | النتائج: {len(all_findings)} | الصفحات التقديرية: {page_num - 1}</p>"
    ]
    for f in all_findings[:1500]:
        html_body.append(
            f"<h3>[{html.escape(f['rule_id'])}] {html.escape(f['file'])} — سطر {f['line']} ({html.escape(f['severity'])})</h3>"
            f"<p>{html.escape(f['title'])}<br><strong>التوصية:</strong> {html.escape(f['fix'])}</p>"
            f"<pre>{html.escape(f['snippet'])}</pre>"
        )
    html_body.append("</body></html>")
    doc_path.write_text("\ufeff" + "\n".join(html_body), encoding="utf-8")

    return md_path, json_path, doc_path, len(all_findings), page_num - 1, duplicate_globals


def main():
    files = collect_files(PROJECT_ROOT)
    results = [scan_file(p, PROJECT_ROOT) for p in files]
    md_path, json_path, doc_path, findings_cnt, pages_cnt, dup_globals = build_reports(results)
    print(f"✅ تم الفحص بنجاح!")
    print(f"📄 عدد الصفحات التقديرية في التقرير: {pages_cnt} صفحة | إجمالي النتائج المفحوصة: {findings_cnt}")
    print(f"🔀 رموز window.* مكررة عبر الملفات: {len(dup_globals)}")
    print(f"📝 تقرير Markdown/صفحات: {md_path}")
    print(f"📘 تقرير Word: {doc_path}")
    print(f"🤖 تقرير JSON للذكاء الاصطناعي: {json_path}")


if __name__ == "__main__":
    main()
