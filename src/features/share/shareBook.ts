import { Alert, Share } from 'react-native';

import type { BookId } from '../books/types';
import { createBookUrl } from './deepLink';

export type ShareableBook = {
  id: BookId;
  title: string;
  author: string;
};

export type ShareOutcome = 'shared' | 'dismissed' | 'failed';

export function buildShareMessage(book: ShareableBook, url: string): string {
  return `"${book.title}" by ${book.author} on ReadList: ${url}`;
}

/** Opens the native share sheet for a book link. Never throws. */
export async function shareBook(book: ShareableBook): Promise<ShareOutcome> {
  const url = createBookUrl(book.id);
  try {
    const result = await Share.share(
      {
        // Android ignores `url`, so the link must also be inside the message.
        message: buildShareMessage(book, url),
        url,
        title: book.title,
      },
      { dialogTitle: `Share ${book.title}`, subject: `${book.title} on ReadList` },
    );
    return result.action === Share.sharedAction ? 'shared' : 'dismissed';
  } catch {
    Alert.alert('Could not share', 'Something went wrong while opening the share sheet. Please try again.');
    return 'failed';
  }
}
