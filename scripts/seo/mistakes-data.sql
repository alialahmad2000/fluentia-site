-- SELECT-only aggregates for /guide/saudi-english-mistakes-data. No text columns are read.
-- Each block is run separately by mistakes-data.mjs (marker: "-- name:").

-- name: overview
select count(*)::int occurrences, count(distinct student_id)::int students, count(distinct attempt_id)::int attempts,
       min(occurred_at)::date first_date, max(occurred_at)::date last_date, count(distinct rule_key)::int rules_seen
from student_mistake_occurrences;

-- name: by_skill
select skill, count(*)::int occurrences, count(distinct student_id)::int students, count(distinct attempt_id)::int attempts
from student_mistake_occurrences group by 1 order by 2 desc;

-- name: by_family
select r.family, count(*)::int occurrences, count(distinct o.student_id)::int students
from student_mistake_occurrences o join mistake_rules r on r.key = o.rule_key
group by 1 order by 2 desc;

-- name: by_rule
select o.rule_key, r.label_ar, r.label_en, r.family, count(*)::int occurrences,
       count(distinct o.student_id)::int students,
       count(*) filter (where o.skill='writing')::int in_writing,
       count(*) filter (where o.skill='speaking')::int in_speaking
from student_mistake_occurrences o join mistake_rules r on r.key = o.rule_key
group by 1,2,3,4 order by 5 desc, 6 desc limit 25;
