import {
  authorKeyToId,
  cleanDescription,
  detailsToSummary,
  isMappableAuthorWork,
  isMappableSearchDoc,
  mapAuthorWork,
  mapSearchDoc,
  mapSearchResponse,
  mapSubjectWork,
  mapWork,
  parseFirstYear,
  selectMoreByAuthor,
  workKeyToId,
} from '../mappers';
import type { RawAuthorWorkEntry, RawSearchDoc, RawSubjectWork, RawWork } from '../openLibraryTypes';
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

describe('mapSearchDoc', () => {
  it('maps a full search doc', () => {
    expect(
      mapSearchDoc({
        key: '/works/OL893414W',
        title: 'Dune',
        author_name: ['Frank Herbert'],
        cover_i: 11481354,
        first_publish_year: 1965,
      }),
    ).toEqual({ id: 'OL893414W', title: 'Dune', author: 'Frank Herbert', coverId: 11481354, firstPublishYear: 1965 });
  });

  it('falls back when author, cover and year are missing', () => {
    expect(mapSearchDoc({ key: '/works/OL1W', title: 'Anonymous' })).toEqual({
      id: 'OL1W',
      title: 'Anonymous',
      author: 'Unknown author',
      coverId: undefined,
      firstPublishYear: undefined,
    });
  });

  it('uses the first non-blank author and trims the title', () => {
    const book = mapSearchDoc({ key: '/works/OL2W', title: '  Emma ', author_name: [' ', 'Jane Austen'] });
    expect(book.author).toBe('Jane Austen');
    expect(book.title).toBe('Emma');
  });

  it.each([0, -1, null])('treats cover_i %p as no cover', (cover) => {
    expect(mapSearchDoc({ key: '/works/OL3W', title: 'X', cover_i: cover }).coverId).toBeUndefined();
  });

  it('treats a null year as missing', () => {
    expect(mapSearchDoc({ key: '/works/OL4W', title: 'X', first_publish_year: null }).firstPublishYear).toBeUndefined();
  });
});

describe('isMappableSearchDoc', () => {
  it('accepts a work with a title', () => {
    expect(isMappableSearchDoc({ key: '/works/OL893414W', title: 'Dune' })).toBe(true);
  });

  it.each<[string, RawSearchDoc]>([
    ['an edition key', { key: '/books/OL123M', title: 'Dune' }],
    ['an author key', { key: '/authors/OL79034A', title: 'Frank Herbert' }],
    ['a bare id', { key: 'OL893414W', title: 'Dune' }],
    ['a missing key', { title: 'Dune' }],
    ['a missing title', { key: '/works/OL893414W' }],
    ['a blank title', { key: '/works/OL893414W', title: '   ' }],
  ])('rejects %s', (_label, doc) => {
    expect(isMappableSearchDoc(doc)).toBe(false);
  });
});

describe('mapSearchResponse', () => {
  it('skips unusable docs, keeps order and drops duplicate ids', () => {
    const books = mapSearchResponse({
      docs: [
        { key: '/works/OL1W', title: 'First' },
        { key: '/books/OL9M', title: 'An edition' },
        { key: '/works/OL2W' },
        { key: '/works/OL3W', title: 'Third' },
        { key: '/works/OL1W', title: 'First again' },
      ],
    });
    expect(books.map((book) => book.id)).toEqual(['OL1W', 'OL3W']);
    expect(books[0].title).toBe('First');
  });

  it('returns an empty list when docs is missing', () => {
    expect(mapSearchResponse({})).toEqual([]);
  });
});

describe('mapAuthorWork', () => {
  it('uses the first cover above 0 and the given author name', () => {
    expect(mapAuthorWork({ key: '/works/OL66562W', title: 'Emma', covers: [-1, 9278292, 12345] }, 'Jane Austen')).toEqual({
      id: 'OL66562W',
      title: 'Emma',
      author: 'Jane Austen',
      coverId: 9278292,
    });
  });

  it.each<[string, RawAuthorWorkEntry['covers']]>([
    ['no covers field', undefined],
    ['null covers', null],
    ['an empty list', []],
    ['only -1', [-1]],
  ])('has no cover with %s', (_label, covers) => {
    const book = mapAuthorWork({ key: '/works/OL1W', title: ' Persuasion ', covers }, 'Jane Austen');
    expect(book.coverId).toBeUndefined();
    expect(book.title).toBe('Persuasion');
    expect(book.firstPublishYear).toBeUndefined();
  });

  it('accepts only /works/ keys with a title', () => {
    expect(isMappableAuthorWork({ key: '/works/OL1W', title: 'Emma' })).toBe(true);
    expect(isMappableAuthorWork({ key: '/books/OL1M', title: 'Emma' })).toBe(false);
    expect(isMappableAuthorWork({ key: '/works/OL1W', title: '  ' })).toBe(false);
    expect(isMappableAuthorWork({ title: 'Emma' })).toBe(false);
  });
});

describe('selectMoreByAuthor', () => {
  const ids = (books: { id: string }[]) => books.map((book) => book.id);

  it('excludes the current book by route id and by loaded (redirected) id', () => {
    const entries: RawAuthorWorkEntry[] = [
      { key: '/works/OL1W', title: 'Route id' },
      { key: '/works/OL2W', title: 'Loaded id' },
      { key: '/works/OL3W', title: 'Other' },
    ];
    expect(ids(selectMoreByAuthor(entries, 'A', ['OL1W', 'OL2W']))).toEqual(['OL3W']);
  });

  it('drops non-work keys, missing keys and blank or missing titles', () => {
    const entries: RawAuthorWorkEntry[] = [
      { key: '/books/OL9M', title: 'Edition' },
      { title: 'No key' },
      { key: '/works/OL4W', title: '   ' },
      { key: '/works/OL5W' },
      { key: '/works/OL6W', title: 'Kept' },
    ];
    expect(ids(selectMoreByAuthor(entries, 'A', []))).toEqual(['OL6W']);
  });

  it('drops duplicate ids and duplicate titles (case-insensitive), keeping the first', () => {
    const entries: RawAuthorWorkEntry[] = [
      { key: '/works/OL1W', title: 'Emma' },
      { key: '/works/OL1W', title: 'Emma (again)' },
      { key: '/works/OL2W', title: 'EMMA' },
      { key: '/works/OL3W', title: ' emma ' },
      { key: '/works/OL4W', title: 'Persuasion' },
    ];
    expect(ids(selectMoreByAuthor(entries, 'A', []))).toEqual(['OL1W', 'OL4W']);
  });

  it('does not let the current book block another work with the same title', () => {
    const entries: RawAuthorWorkEntry[] = [
      { key: '/works/OL1W', title: 'Emma' },
      { key: '/works/OL2W', title: 'Emma' },
    ];
    expect(ids(selectMoreByAuthor(entries, 'A', ['OL1W']))).toEqual(['OL2W']);
  });

  it('puts books with covers first and otherwise keeps the API order', () => {
    const entries: RawAuthorWorkEntry[] = [
      { key: '/works/OL1W', title: 'No cover 1' },
      { key: '/works/OL2W', title: 'Cover 1', covers: [11] },
      { key: '/works/OL3W', title: 'No cover 2', covers: [-1] },
      { key: '/works/OL4W', title: 'Cover 2', covers: [22] },
    ];
    expect(ids(selectMoreByAuthor(entries, 'A', []))).toEqual(['OL2W', 'OL4W', 'OL1W', 'OL3W']);
  });

  it('caps the result at max (default 10) after sorting', () => {
    const entries: RawAuthorWorkEntry[] = Array.from({ length: 14 }, (_, index) => ({
      key: `/works/OL${index + 1}W`,
      title: `Book ${index + 1}`,
      covers: index >= 10 ? [index] : undefined,
    }));
    const result = selectMoreByAuthor(entries, 'A', []);
    expect(result).toHaveLength(10);
    expect(ids(result).slice(0, 4)).toEqual(['OL11W', 'OL12W', 'OL13W', 'OL14W']);
    expect(selectMoreByAuthor(entries, 'A', [], 3)).toHaveLength(3);
  });

  it('sets the author name on every book', () => {
    const [book] = selectMoreByAuthor([{ key: '/works/OL1W', title: 'Emma' }], 'Jane Austen', []);
    expect(book.author).toBe('Jane Austen');
  });
});
