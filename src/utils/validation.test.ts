import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWaitlistCsv,
  escapeCsvCell,
  extractYouTubeId,
  filterTeasers,
  hashEmailKey,
  normalizeEmail,
  validateEmail,
  validateTeaserInput,
  validateWaitlistInput,
  type TeaserVideo,
} from './validation';

test('normalizeEmail trims and lowercases', () => {
  assert.equal(normalizeEmail('  Student@Example.COM '), 'student@example.com');
});

test('validateEmail accepts valid addresses and rejects malformed ones', () => {
  assert.equal(validateEmail('aarav@example.com'), null);
  assert.ok(validateEmail(''));
  assert.ok(validateEmail('not-an-email'));
  assert.ok(validateEmail('a@b'));
  assert.ok(validateEmail(`${'a'.repeat(250)}@example.com`));
});

test('validateWaitlistInput enforces email, target year, and consent', () => {
  assert.equal(
    validateWaitlistInput({ email: 'me@jeerot.in', targetYear: '2027', consent: true }),
    null,
  );
  const errs = validateWaitlistInput({ email: 'bad', targetYear: '2099', consent: false });
  assert.ok(errs?.email);
  assert.ok(errs?.targetYear);
  assert.ok(errs?.consent);
});

test('extractYouTubeId parses watch, shorts, embed, live, and youtu.be URLs', () => {
  const id = 'dQw4w9WgXcQ';
  assert.equal(extractYouTubeId(`https://www.youtube.com/watch?v=${id}`), id);
  assert.equal(extractYouTubeId(`https://youtu.be/${id}?si=xyz`), id);
  assert.equal(extractYouTubeId(`https://youtube.com/shorts/${id}`), id);
  assert.equal(extractYouTubeId(`https://m.youtube.com/shorts/${id}?feature=share`), id);
  assert.equal(extractYouTubeId(`https://www.youtube.com/embed/${id}`), id);
  assert.equal(extractYouTubeId(`http://www.youtube.com/watch?v=${id}`), null);
  assert.equal(extractYouTubeId('https://vimeo.com/12345678901'), null);
  assert.equal(extractYouTubeId('javascript:alert(1)'), null);
});

test('validateTeaserInput validates title, subject, topic, and URL together', () => {
  const valid = validateTeaserInput({
    title: 'Projectile motion in 45 seconds',
    subject: 'Physics',
    topic: 'Kinematics',
    youtubeUrl: 'https://youtube.com/shorts/abc123XYZ_9',
  });
  assert.equal(valid.errors, null);
  assert.equal(valid.youtubeId, 'abc123XYZ_9');

  const invalid = validateTeaserInput({
    title: 'A',
    subject: 'Biology',
    topic: 'X',
    youtubeUrl: 'https://evil.com/watch?v=abc123XYZ_9',
  });
  assert.ok(invalid.errors?.title);
  assert.ok(invalid.errors?.subject);
  assert.ok(invalid.errors?.topic);
  assert.ok(invalid.errors?.youtubeUrl);
});

test('filterTeasers filters cleanly by subject or returns all', () => {
  const sample: TeaserVideo[] = [
    {
      id: '1',
      title: 'Torque basics',
      subject: 'Physics',
      topic: 'Rotation',
      youtubeUrl: 'https://youtu.be/abc123XYZ_1',
      youtubeId: 'abc123XYZ_1',
      createdBy: 'u1',
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: '2',
      title: 'Benzene resonance',
      subject: 'Chemistry',
      topic: 'GOC',
      youtubeUrl: 'https://youtu.be/abc123XYZ_2',
      youtubeId: 'abc123XYZ_2',
      createdBy: 'u1',
      createdAtMs: 2,
      updatedAtMs: 2,
    },
  ];
  assert.equal(filterTeasers(sample, 'All').length, 2);
  assert.equal(filterTeasers(sample, 'Physics').length, 1);
  assert.equal(filterTeasers(sample, 'Maths').length, 0);
});

test('escapeCsvCell and buildWaitlistCsv prevent formula injection', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  const csv = buildWaitlistCsv([
    {
      id: 'hash1',
      email: 'student@example.com',
      targetYear: '2027',
      consent: true,
      createdAtMs: Date.UTC(2026, 11, 22, 10, 0, 0),
    },
  ]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /Email,Target JEE Year,Consent,Joined At/);
  assert.match(lines[1], /"student@example\.com","2027","Yes","2026-12-22T10:00:00\.000Z"/);
});

test('hashEmailKey returns deterministic 64-char lowercase hex digest', async () => {
  const a = await hashEmailKey('User@Example.COM');
  const b = await hashEmailKey('  user@example.com ');
  assert.equal(a, b);
  assert.match(a, /^[a-f0-9]{64}$/);
});
