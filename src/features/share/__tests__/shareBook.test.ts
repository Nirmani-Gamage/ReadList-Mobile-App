import { Alert, Share } from 'react-native';

import { shareBook } from '../shareBook';

// null = a development or production build; a string = Expo Go's link base.
let mockExpoGoBase: string | null = null;

jest.mock('../linkEnvironment', () => ({
  getExpoGoLinkBase: () => mockExpoGoBase,
}));

const book = { id: 'OL45804W', title: 'Fantastic Mr Fox', author: 'Roald Dahl' };

afterEach(() => {
  jest.restoreAllMocks();
  mockExpoGoBase = null;
});

describe('shareBook in Expo Go', () => {
  it('shares the exp:// link that Expo Go can open', async () => {
    mockExpoGoBase = 'exp://192.168.1.5:8081/--/';
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction, activityType: undefined });

    await shareBook(book);

    const [content] = share.mock.calls[0];
    expect(content).toMatchObject({ url: 'exp://192.168.1.5:8081/--/book/OL45804W' });
    expect('message' in content && content.message).toBe(
      '"Fantastic Mr Fox" by Roald Dahl on ReadList: exp://192.168.1.5:8081/--/book/OL45804W',
    );
  });
});

describe('shareBook', () => {
  it('shares a message containing the title, author and link, and passes url', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction, activityType: undefined });

    await expect(shareBook(book)).resolves.toBe('shared');

    expect(share).toHaveBeenCalledTimes(1);
    const [content] = share.mock.calls[0];
    expect(content).toMatchObject({ url: 'readlist://book/OL45804W' });
    expect('message' in content && content.message).toBe(
      '"Fantastic Mr Fox" by Roald Dahl on ReadList: readlist://book/OL45804W',
    );
  });

  it('reports a dismissed share sheet', async () => {
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.dismissedAction, activityType: undefined });
    await expect(shareBook(book)).resolves.toBe('dismissed');
  });

  it('shows a friendly alert instead of throwing when sharing fails', async () => {
    jest.spyOn(Share, 'share').mockRejectedValue(new Error('no share sheet'));
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);

    await expect(shareBook(book)).resolves.toBe('failed');
    expect(alert).toHaveBeenCalledWith('Could not share', expect.any(String));
  });
});
