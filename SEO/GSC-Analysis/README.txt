SEO/GSC-Analysis — monthly GSC + GA4 analysis output
====================================================

Written by the NumNums-SEO-Monthly (formerly -Weekly) cloud routine. Machine-readable only —
these files are meant to be pasted into a Claude chat, not read for pleasure.

FILES
-----
DD-MM-YYYY-GSC-Analysis.txt   One per run. Self-contained: a fresh Claude chat
                              with zero context can read one file and fully
                              understand that week.
history-index.txt             Append-only ledger, one line per run. Lets the
                              routine get a long-range view without parsing
                              every prior file.
FAILED-DD-MM-YYYY-...txt      Written instead of an analysis file when the run
                              aborts (e.g. git pull conflict).

DATA SOURCES (since 2026-09: Google's own APIs via a service account;
Supermetrics and Windsor.ai are retired for this routine)
-----------------------------
Google Search Console   sc-domain:numnumsbakery.com.au
                        skills/seo-audit/scripts/gsc_query.py
Google Analytics 4      property 531794710
                        skills/seo-audit/scripts/ga4_report.py (--days only)
                        plus direct GA4 Data API v1beta calls for explicit
                        windows, channels, audience and events
Credentials             GOOGLE_SA_JSON_B64 env var, decoded to /tmp each run
                        (outside the repo) and deleted at the end.

Never fabricate a metric value; write NO DATA instead.

WINDOWS CAPTURED EACH RUN
-------------------------
last 7d, previous 7d, last 28d, previous 28d, last 3mo, last 6mo, last 12mo

CONVENTIONS
-----------
Dates in filenames are zero-padded DD-MM-YYYY of the run date.
Window boundaries inside each file are explicit ISO dates.
Every number carries its window label and unit.
