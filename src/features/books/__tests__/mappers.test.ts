import { mapSubjectWork, workKeyToId } from '../mappers';
import type { RawSubjectWork } from '../openLibraryTypes';
import { coverUrl } from '../types';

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
