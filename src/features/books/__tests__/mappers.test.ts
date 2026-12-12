import {
  authorKeyToId,
  cleanDescription,
  detailsToSummary,
  mapSubjectWork,
  mapWork,
  parseFirstYear,
  workKeyToId,
} from '../mappers';
import type { RawSubjectWork, RawWork } from '../openLibraryTypes';
import { coverUrl, isValidBookId } from '../types';

describe('workKeyToId', () => {
  it('strips the /works/ prefix', () => {
    expect(workKeyToId('/works/OL45804W')).toBe('OL45804W');
  });

  it('leaves a bare id unchanged', () => {
    expect(workKeyToId('OL45804W')).toBe('OL45804W');
  });
});

describe('mapSubjectWork', () => {
  it('maps a full raw work', () => {
    const raw: RawSubjectWork = {
      key: '/works/OL66554W',
      title: 'Pride and Prejudice',
      authors: [{ key: '/authors/OL21594A', name: 'Jane Austen' }],
      cover_id: 14348537,
      first_publish_year: 1813,
    };

    expect(mapSubjectWork(raw)).toEqual({
      id: 'OL66554W',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      coverId: 14348537,
      firstPublishYear: 1813,
    });
  });

  it('uses the first author when there are several', () => {
    const raw: RawSubjectWork = {
      key: '/works/OL1W',
      title: 'Anthology',
      authors: [{ name: 'First Author' }, { name: 'Second Author' }],
    };
    expect(mapSubjectWork(raw).author).toBe('First Author');
  });

  it('falls back to "Unknown author" and leaves optional fields undefined', () => {
    const result = mapSubjectWork({ key: '/works/OL2W', title: 'Mystery Book' });

    expect(result.author).toBe('Unknown author');
    expect(result.coverId).toBeUndefined();
    expect(result.firstPublishYear).toBeUndefined();
  });

  it('treats null cover and year, and empty authors, as missing', () => {
    const result = mapSubjectWork({
      key: '/works/OL3W',
      title: 'Nulls',
      authors: [],
      cover_id: null,
      first_publish_year: null,
    });

    expect(result.author).toBe('Unknown author');
    expect(result.coverId).toBeUndefined();
    expect(result.firstPublishYear).toBeUndefined();
  });
});

describe('coverUrl', () => {
  it('builds a medium cover URL by default', () => {
    expect(coverUrl(14348537)).toBe('https://covers.openlibrary.org/b/id/14348537-M.jpg');
  });

  it('supports other sizes', () => {
    expect(coverUrl(14348537, 'L')).toBe('https://covers.openlibrary.org/b/id/14348537-L.jpg');
  });

  it('returns undefined when there is no cover id', () => {
    expect(coverUrl(undefined)).toBeUndefined();
  });
});

describe('authorKeyToId', () => {
  it('strips the /authors/ prefix', () => {
    expect(authorKeyToId('/authors/OL23919A')).toBe('OL23919A');
  });
});

describe('mapWork', () => {
  const baseWork: RawWork = { key: '/works/OL45804W', title: 'Fantastic Mr Fox' };

  it('uses a plain string description, trimmed', () => {
    const result = mapWork({ ...baseWork, description: '  A clever fox.  ' });
    expect(result.description).toBe('A clever fox.');
  });

  it('uses the value of an object description', () => {
    const result = mapWork({ ...baseWork, description: { type: '/type/text', value: 'Novel of manners.\r\n\r\nMore.' } });
    expect(result.description).toBe('Novel of manners.\n\nMore.');
  });

  it('leaves description undefined when missing or blank', () => {
    expect(mapWork(baseWork).description).toBeUndefined();
    expect(mapWork({ ...baseWork, description: '   ' }).description).toBeUndefined();
  });

  it('maps a full work', () => {
    const result = mapWork({
      ...baseWork,
      description: 'A fox outwits three farmers.',
      subjects: ['Foxes', 'Farmers'],
      covers: [6498519],
      authors: [{ author: { key: '/authors/OL34184A' } }],
      first_publish_date: '1970',
    });

    expect(result).toEqual({
      id: 'OL45804W',
      title: 'Fantastic Mr Fox',
      description: 'A fox outwits three farmers.',
      subjects: ['Foxes', 'Farmers'],
      coverId: 6498519,
      authorId: 'OL34184A',
      firstPublishDate: '1970',
    });
  });

  it('picks the first positive cover id', () => {
    expect(mapWork({ ...baseWork, covers: [-1, 123] }).coverId).toBe(123);
  });

  it('has no cover id when covers are missing or all invalid', () => {
    expect(mapWork(baseWork).coverId).toBeUndefined();
    expect(mapWork({ ...baseWork, covers: [-1] }).coverId).toBeUndefined();
  });

  it('extracts authorId from the first author key', () => {
    const result = mapWork({
      ...baseWork,
      authors: [{ author: { key: '/authors/OL23919A' } }, { author: { key: '/authors/OL2A' } }],
    });
    expect(result.authorId).toBe('OL23919A');
  });

  it('has no authorId when there are no authors', () => {
    expect(mapWork(baseWork).authorId).toBeUndefined();
  });

  it('caps subjects at 8 and defaults to an empty list', () => {
    const subjects = Array.from({ length: 12 }, (_, i) => `Subject ${i + 1}`);
    expect(mapWork({ ...baseWork, subjects }).subjects).toEqual(subjects.slice(0, 8));
    expect(mapWork(baseWork).subjects).toEqual([]);
  });

  it('falls back to "Untitled" when the title is missing', () => {
    expect(mapWork({ key: '/works/OL1W' }).title).toBe('Untitled');
  });
});

describe('cleanDescription', () => {
  it('drops the section after a horizontal rule and unwraps links', () => {
    const raw =
      'Frodo must destroy the Ring.\r\n\r\n---\r\n\r\n**Contains**\r\n\r\n- [The Fellowship of the Ring](https://openlibrary.org/works/OL14933414W)\r\n- [The Lord of the Rings \\[2/2\\]](https://openlibrary.org/works/OL27306128W)';
    expect(cleanDescription(raw)).toBe('Frodo must destroy the Ring.');
  });

  it('unwraps inline markdown links and removes reference links', () => {
    const raw = 'Read [the book](https://example.com/book_(1)) today. ([source][1])\n\n[1]: https://example.com/source';
    expect(cleanDescription(raw)).toBe('Read the book today.');
  });

  it('removes bold markers and keeps paragraphs', () => {
    expect(cleanDescription('**Bold** start.\n\n\n\nNext paragraph.')).toBe('Bold start.\n\nNext paragraph.');
  });
});

describe('isValidBookId', () => {
  it('accepts an Open Library work id', () => {
    expect(isValidBookId('OL45804W')).toBe(true);
  });

  it.each(['', 'abc', 'OL45804A', '../etc', 'OL45804W/../x', ' OL45804W', 'ol45804w'])('rejects %p', (id) => {
    expect(isValidBookId(id)).toBe(false);
  });
});

describe('parseFirstYear', () => {
  it.each([
    ['1853', 1853],
    ['June 1, 1970', 1970],
    ['c1999', 1999],
    ['1954-1955', 1954],
  ])('parses %p as %p', (input, expected) => {
    expect(parseFirstYear(input)).toBe(expected);
  });

  it.each([undefined, '', 'unknown', '12345', '99'])('returns undefined for %p', (input) => {
    expect(parseFirstYear(input)).toBeUndefined();
  });
});

describe('detailsToSummary', () => {
  it('builds the favourite summary from details and the author name', () => {
    const summary = detailsToSummary(
      { id: 'OL66554W', title: 'Pride and Prejudice', subjects: ['Romance'], coverId: 14348537, firstPublishDate: '1853' },
      'Jane Austen',
    );
    expect(summary).toEqual({
      id: 'OL66554W',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      coverId: 14348537,
      firstPublishYear: 1853,
    });
  });
});
