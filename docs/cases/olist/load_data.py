"""Aggregate-only, in-memory replay. Run with Python 3.9+ and SQLite 3.25+."""
import csv
import io
import sqlite3
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
COLUMNS = {
    "orders": "order_id customer_id order_status order_purchase_timestamp "
              "order_delivered_carrier_date order_delivered_customer_date order_estimated_delivery_date",
    "customers": "customer_id customer_state",
    "order_reviews": "order_id review_score review_answer_timestamp",
}


def load(archive, db):
    db.execute("PRAGMA temp_store=MEMORY")
    with zipfile.ZipFile(archive) as z:
        for table, names in COLUMNS.items():
            cols = names.split()
            columns = ", ".join(name + " TEXT" for name in cols)
            db.execute(f"CREATE TABLE {table} ({columns})")
            path = f"olist_{table}_dataset.csv"
            with io.TextIOWrapper(z.open(path), encoding="utf-8-sig", newline="") as f:
                rows = ([row[name] for name in cols] for row in csv.DictReader(f))
                db.executemany(f"INSERT INTO {table} VALUES ({','.join('?' for _ in cols)})", rows)
    for script in ("analysis.sql", "replay.sql"):
        db.executescript((HERE / script).read_text(encoding="utf-8"))


def validate(db):
    def check(sql, expected):
        got = db.execute(sql).fetchone()
        if got != expected:
            raise ValueError(f"Recheck source version and assumptions. Expected {expected}, got {got}.")
    check("SELECT COUNT(*),COUNT(DISTINCT order_id),SUM(late),SUM(late*low) FROM base",
          (40270,40270,3477,2250))
    check("SELECT COUNT(*) FROM orders LEFT JOIN customers USING(customer_id) "
          "WHERE customer_state IS NULL OR customer_state=''", (0,))
    check("SELECT COUNT(*) FROM order_reviews WHERE review_score NOT IN ('1','2','3','4','5') "
          "OR DATETIME(review_answer_timestamp) IS NULL", (0,))
    check("SELECT COUNT(*) FROM orders WHERE order_delivered_customer_date<>'' "
          "AND DATETIME(order_delivered_customer_date) IS NULL", (0,))
    check("SELECT COUNT(*) FROM (SELECT order_id FROM eligible GROUP BY order_id HAVING COUNT(*)>1)",(0,))
    check("SELECT COUNT(*) FROM (SELECT sample,order_id FROM scored "
          "GROUP BY sample,order_id HAVING COUNT(*)>1)",(0,))
    check("SELECT MAX(review_answer_timestamp)>=DATETIME((SELECT MAX(trigger_at) FROM eligible),'+30 days') "
          "FROM order_reviews", (1,))
    check("SELECT COUNT(*) FROM replay WHERE picked<>reviewed30+no_review30 "
          "OR low30>reviewed30 OR low30_pre_april_purchase>low30", (0,))
    check("SELECT COUNT(*) FROM (SELECT sample,region,daily_cap FROM replay "
          "WHERE period IN ('2018-Q2','2018-04','2018-05','2018-06') GROUP BY 1,2,3 "
          "HAVING SUM(CASE WHEN period='2018-Q2' THEN low30 ELSE -low30 END)<>0 "
          "OR SUM(CASE WHEN period='2018-Q2' THEN picked ELSE -picked END)<>0)",(0,))
    check("SELECT COUNT(*),SUM(late_low) FROM purchases WHERE period='2018-H1'",(27,2250))
    check("SELECT COUNT(*) FROM thresholds WHERE min_days_late=1 AND max_stars=2 AND "
          "delayed_low<>(SELECT late_low FROM purchases WHERE period='2018-Q2' "
          "AND purchases.region=thresholds.region)",(0,))


def main(archive):
    db = sqlite3.connect(":memory:")
    try:
        load(archive,db)
        validate(db)
        for view in ("purchases", "thresholds", "replay"):
            cursor = db.execute("SELECT * FROM " + view)
            rows = cursor.fetchall()
            with (HERE / (view + ".csv")).open("w", encoding="utf-8-sig", newline="") as f:
                out = csv.writer(f)
                out.writerow(col[0] for col in cursor.description)
                out.writerows(rows)
            print(f"{view}.csv · {len(rows)} aggregate rows")
    finally:
        db.close()


if __name__ == "__main__":
    main(Path(sys.argv[1]) if len(sys.argv)>1 else HERE / "dataset.zip")
