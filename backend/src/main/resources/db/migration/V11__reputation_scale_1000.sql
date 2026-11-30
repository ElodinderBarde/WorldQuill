-- Reputation scale -1000..1000 instead of -100..100 (wish of the user: finer steps).
-- Existing values and their history are multiplied by 10, so that every standing keeps its tier
-- (tiers scaled too: e.g. "Verehrt" from 900 instead of 90).
UPDATE reputation SET amount = amount * 10 WHERE amount IS NOT NULL;
UPDATE reputation_event SET amount_change = amount_change * 10, amount_after = amount_after * 10;
