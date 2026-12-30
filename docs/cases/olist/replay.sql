-- Additional historical stress tests. Keep each order once before creating scenarios.
CREATE INDEX ix_review_time ON order_reviews(order_id,review_answer_timestamp);
CREATE UNIQUE INDEX ix_order ON orders(order_id);
CREATE UNIQUE INDEX ix_customer ON customers(customer_id);

-- Count rankings allow ties. All purchase windows are in 2018.
CREATE TEMP VIEW purchases AS
WITH windows AS (
    SELECT '2018-H1' period, region, late, low FROM base
    UNION ALL SELECT '2018-'||quarter, region, late, low FROM base
    UNION ALL SELECT SUBSTR(order_purchase_timestamp,1,7), region, late, low
    FROM base JOIN orders USING(order_id)
), counts AS (
    SELECT period, region, COUNT(*) AS delivered, SUM(late) AS late,
           COUNT(low) AS reviewed, SUM(CASE WHEN low AND late THEN 1 ELSE 0 END) AS late_low
    FROM windows GROUP BY period,region
)
SELECT *, RANK() OVER (PARTITION BY period ORDER BY late_low DESC) AS position
FROM counts ORDER BY period, position, region;

CREATE TEMP VIEW thresholds AS
WITH depth(d) AS (VALUES(1),(4),(8)), stars(s) AS (VALUES(1),(2),(3)),
counts AS (
    SELECT d AS min_days_late, s AS max_stars, region, COUNT(*) AS delivered,
           SUM(days_late>=d) AS delayed,
           SUM(CASE WHEN days_late>=d AND score<=s THEN 1 ELSE 0 END) AS delayed_low
    FROM base CROSS JOIN depth CROSS JOIN stars WHERE quarter='Q2' GROUP BY d,s,region
)
SELECT *, RANK() OVER (PARTITION BY min_days_late,max_stars ORDER BY delayed_low DESC) AS position
FROM counts ORDER BY min_days_late,max_stars,position,region;

-- Proxy queue: one opportunity per order at 09:00 on day D+1. A missing delivery
-- timestamp is retained. Final status must not filter the operational scenario.
CREATE TEMP TABLE eligible AS
WITH clock AS (
  SELECT o.*, c.customer_state AS region,
         DATETIME(DATE(order_estimated_delivery_date),'+1 day','+9 hours') AS trigger_at
  FROM orders o JOIN customers c USING(customer_id)
)
SELECT q.order_id,q.order_purchase_timestamp,q.region,q.trigger_at,q.order_status
FROM clock q
WHERE q.trigger_at>='2018-04-01' AND q.trigger_at<'2018-08-01'
  AND DATETIME(q.order_purchase_timestamp)<q.trigger_at
  AND DATETIME(q.order_delivered_carrier_date)<=q.trigger_at
  AND (DATETIME(q.order_delivered_customer_date)>q.trigger_at
       OR DATETIME(q.order_delivered_customer_date) IS NULL)
  AND NOT EXISTS (
     SELECT 1 FROM order_reviews r WHERE r.order_id=q.order_id
       AND DATETIME(r.review_answer_timestamp)<=q.trigger_at
  );

-- The retrospective "delivered_only" diagnostic is infeasible in real time.
-- Prioritize oldest purchase within a day. The order ID only resolves exact ties.
-- Select queue positions before labeling reviews. No overflow rolls forward.
CREATE TEMP TABLE worklist AS
WITH scope AS (
  SELECT 'all_in_transit' AS sample,* FROM eligible
  UNION ALL SELECT 'delivered_only',* FROM eligible WHERE order_status='delivered'
)
SELECT *, ROW_NUMBER() OVER (
    PARTITION BY sample,region,DATE(trigger_at)
    ORDER BY order_purchase_timestamp, order_id
  ) AS queue_pos
FROM scope;

CREATE TEMP TABLE scored AS
SELECT w.*,
       (SELECT CAST(r.review_score AS INTEGER)
        FROM order_reviews r
        WHERE r.order_id=w.order_id AND DATETIME(r.review_answer_timestamp)>w.trigger_at
          AND DATETIME(r.review_answer_timestamp)<=DATETIME(w.trigger_at,'+30 days')
        ORDER BY r.review_answer_timestamp DESC, CAST(r.review_score AS INTEGER) DESC LIMIT 1
       ) AS stars30
FROM worklist w;

-- Non-additive, overlapping periods. July is a small follow-up, not a prospective test.
CREATE TEMP VIEW replay AS
WITH periods(period,first_day,until_day) AS (
 VALUES ('2018-Q2','2018-04-01','2018-07-01'), ('2018-05+06','2018-05-01','2018-07-01'),
        ('2018-04','2018-04-01','2018-05-01'), ('2018-05','2018-05-01','2018-06-01'),
        ('2018-06','2018-06-01','2018-07-01'), ('2018-07','2018-07-01','2018-08-01')
), budgets(cap) AS (VALUES (1),(3),(5),(10),(NULL)),
counts AS (
 SELECT sample,period,region,cap, COUNT(*) AS picked,
        COUNT(stars30) AS reviewed30,
        COUNT(*)-COUNT(stars30) AS no_review30,
        SUM(CASE WHEN stars30<=2 THEN 1 ELSE 0 END) AS low30,
        SUM(CASE WHEN stars30<=2 AND order_purchase_timestamp<'2018-04-01' THEN 1 ELSE 0 END)
             AS low30_pre_april_purchase,
        SUM(order_status<>'delivered') AS final_status_not_delivered
 FROM scored JOIN periods ON trigger_at>=first_day AND trigger_at<until_day
 CROSS JOIN budgets WHERE cap IS NULL OR queue_pos<=cap
 GROUP BY sample,period,region,cap
)
SELECT sample,period,region,COALESCE(cap,'all') AS daily_cap,picked,reviewed30,no_review30,
       low30,low30_pre_april_purchase,final_status_not_delivered,
       RANK() OVER(PARTITION BY sample,period,cap ORDER BY low30 DESC) AS position
FROM counts ORDER BY sample,period,cap,position,region;
