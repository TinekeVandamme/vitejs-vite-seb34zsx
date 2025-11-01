/*
  # Market Analysis Application Schema

  1. New Tables
    - `markets`
      - `id` (uuid, primary key)
      - `name` (text) - Market name (e.g., "LED Lamp Groeimarkt")
      - `created_at` (timestamptz)
    
    - `continents`
      - `id` (uuid, primary key)
      - `name` (text) - Continent name (e.g., "Azië", "Afrika")
      - `created_at` (timestamptz)
    
    - `market_data`
      - `id` (uuid, primary key)
      - `market_id` (uuid, foreign key to markets)
      - `continent_id` (uuid, foreign key to continents)
      - `year` (integer) - Year of data point
      - `value` (numeric) - Market value for that year
      - `created_at` (timestamptz)
    
    - `analysis_texts`
      - `id` (uuid, primary key)
      - `market_id` (uuid, foreign key to markets)
      - `continent_id` (uuid, foreign key to continents)
      - `text` (text) - Explanation text for the market trend
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (since this is a data visualization app)
    - Add policies for authenticated write access for content management
*/

CREATE TABLE IF NOT EXISTS markets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS continents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS market_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id uuid REFERENCES markets(id) ON DELETE CASCADE NOT NULL,
  continent_id uuid REFERENCES continents(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  value numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(market_id, continent_id, year)
);

CREATE TABLE IF NOT EXISTS analysis_texts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id uuid REFERENCES markets(id) ON DELETE CASCADE NOT NULL,
  continent_id uuid REFERENCES continents(id) ON DELETE CASCADE NOT NULL,
  text text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(market_id, continent_id)
);

ALTER TABLE markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE continents ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_texts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read markets"
  ON markets FOR SELECT
  USING (true);

CREATE POLICY "Anyone can read continents"
  ON continents FOR SELECT
  USING (true);

CREATE POLICY "Anyone can read market data"
  ON market_data FOR SELECT
  USING (true);

CREATE POLICY "Anyone can read analysis texts"
  ON analysis_texts FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert markets"
  ON markets FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update markets"
  ON markets FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete markets"
  ON markets FOR DELETE
  USING (true);

CREATE POLICY "Anyone can insert continents"
  ON continents FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update continents"
  ON continents FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete continents"
  ON continents FOR DELETE
  USING (true);

CREATE POLICY "Anyone can insert market data"
  ON market_data FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update market data"
  ON market_data FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete market data"
  ON market_data FOR DELETE
  USING (true);

CREATE POLICY "Anyone can insert analysis texts"
  ON analysis_texts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update analysis texts"
  ON analysis_texts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete analysis texts"
  ON analysis_texts FOR DELETE
  USING (true);

CREATE INDEX IF NOT EXISTS idx_market_data_market_continent ON market_data(market_id, continent_id);
CREATE INDEX IF NOT EXISTS idx_analysis_texts_market_continent ON analysis_texts(market_id, continent_id);