-- Neon Postgres minimal schema & idempotent seed for kokoro-letter (5 recipients x 8 moods = 40 templates)
CREATE TABLE IF NOT EXISTS letter_templates (
  id TEXT PRIMARY KEY,
  recipient TEXT NOT NULL CHECK (recipient IN ('partner', 'friend', 'family', 'bestfriend', 'colleague')),
  mood TEXT NOT NULL CHECK (mood IN ('thanks', 'care', 'cheer', 'birthday', 'season', 'yoroshiku', 'sorry', 'anniversary')),
  label TEXT NOT NULL,
  to_name TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  from_name TEXT NOT NULL,
  ps_text TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL CHECK (theme IN ('sakura', 'washi', 'midnight', 'mint')),
  stamp TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_letter_templates_published
  ON letter_templates (sort_order, id)
  WHERE is_published = TRUE;

-- Production build falls back to data/templates.seed.json when NEON_DEV_READONLY_URL is unset.
-- Sync rows with data/templates.seed.json via scripts/bake-templates.ts or pg upsert when provisioning Neon.
INSERT INTO letter_templates (id, recipient, mood, label, to_name, title, body, from_name, ps_text, theme, stamp, is_published, sort_order) VALUES
('partner-thanks', 'partner', 'thanks', '日頃の感謝', 'いつもそばにいてくれるあなたへ', '毎日を優しくしてくれてありがとう', E'普段は照れくさくて言葉にできないけれど、忙しい日でもあなたの笑顔やさりげない気遣いに私はいつも救われています。\n\nこれからも無理をしすぎず、美味しいものを食べながら一緒に季節を重ねていこうね。いつも本当にありがとう。', 'あなたより', '追伸：お返しや返信は気にしなくて大丈夫だよ。落ち着いたらまたお茶しようね。', 'sakura', '感謝', TRUE, 1),
('partner-yoroshiku', 'partner', 'yoroshiku', 'これからもよろしく', 'ずっと隣にいたいあなたへ', 'これからも、変わらずよろしくね', E'これまで一緒に過ごしてきた毎日や何気ない笑顔の積み重ねが、私にとってかけがえのない宝物です。\n\n新しい季節も、その先も、ふたりらしく支え合いながら楽しく歩いていこうね。これからもずっとよろしく！', '心をこめて', '追伸：いつも優しくしてくれて本当にありがとう。', 'sakura', '縁', TRUE, 6),
('partner-sorry', 'partner', 'sorry', '仲直り・ごめんね', '大切なあなたへ', 'さっきはごめんね。気持ちを伝えさせてください', E'感情的になってきつい言い方をしてしまい、あなたを悲しい気持ちにさせて本当にごめんなさい。\n\n私にとってあなたは大切な存在だから、ちゃんと向き合って仲直りしたいと思っています。話を聞いてもらえたら嬉しいです。', '反省をこめて', '追伸：気持ちが落ち着いたらで大丈夫だよ。いつでも待っているね。', 'washi', '和解', TRUE, 7),
('partner-anniversary', 'partner', 'anniversary', '記念日の手紙', '大切なパートナーへ', '記念日おめでとう。一緒に重ねた時間に感謝', E'出会ってから今日までの日々を振り返ると、たくさんの優しさと笑顔に支えられてきたことに改めて気づきます。\n\n特別な日も何気ない日常も、あなたと一緒だから愛おしい時間になりました。これからもよろしくね！', '感謝と愛をこめて', '追伸：次の記念日も笑顔で迎えられますように。', 'midnight', '記念', TRUE, 8),
('colleague-thanks', 'colleague', 'thanks', '日頃の感謝', 'いつもお世話になっているあなたへ', '温かいお気遣いに心より感謝申し上げます', E'お忙しい業務の中でもいつも丁寧にご対応くださり、本当にありがとうございます。\n\nご一緒にお仕事を進める中で学ぶことが多く、大変心強く感じております。今後ともどうぞよろしくお願いいたします。', '感謝をこめて', '', 'washi', '感謝', TRUE, 33)
ON CONFLICT (id) DO UPDATE SET
  recipient = EXCLUDED.recipient,
  mood = EXCLUDED.mood,
  label = EXCLUDED.label,
  to_name = EXCLUDED.to_name,
  title = EXCLUDED.title,
  body = EXCLUDED.body,
  from_name = EXCLUDED.from_name,
  ps_text = EXCLUDED.ps_text,
  theme = EXCLUDED.theme,
  stamp = EXCLUDED.stamp,
  is_published = EXCLUDED.is_published,
  sort_order = EXCLUDED.sort_order,
  updated_at = NOW();
