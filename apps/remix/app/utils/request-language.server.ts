import { APP_I18N_OPTIONS, isValidLanguageCode, type SupportedLanguageCodes } from '@documenso/lib/constants/i18n';
import { extractLocaleData } from '@documenso/lib/utils/i18n';
import { prisma } from '@documenso/prisma';

import { langCookie } from '../storage/lang-cookie.server';

// Signing (/sign/:token) and direct template (/d/:token) pages. The `.data`
// suffix is used by React Router data requests.
const RECIPIENT_PATH_REGEX = /\/(sign|d)\/([^/]+?)(?:\.data)?(?:\/|$)/;

const getDocumentLanguage = async (pathname: string): Promise<SupportedLanguageCodes | null> => {
  const match = pathname.match(RECIPIENT_PATH_REGEX);

  if (!match) {
    return null;
  }

  const [, type, token] = match;
  const select = { envelope: { select: { documentMeta: { select: { language: true } } } } };

  const result =
    type === 'sign'
      ? await prisma.recipient.findFirst({ where: { token }, select })
      : await prisma.templateDirectLink.findFirst({ where: { token, enabled: true }, select });

  const language = result?.envelope.documentMeta.language;

  return isValidLanguageCode(language) ? language : null;
};

/**
 * `lang` is what the page is rendered in: the document language on recipient
 * pages, otherwise the visitor's preference.
 *
 * `preferredLang` is the visitor's own preference (cookie, then browser) and is
 * the only one that should be persisted.
 */
export const getRequestLanguage = async (request: Request) => {
  let preferredLang: SupportedLanguageCodes = await langCookie.parse(request.headers.get('cookie') ?? '');

  if (!APP_I18N_OPTIONS.supportedLangs.includes(preferredLang)) {
    preferredLang = extractLocaleData({ headers: request.headers }).lang;
  }

  const documentLang = await getDocumentLanguage(new URL(request.url).pathname);

  return { lang: documentLang ?? preferredLang, preferredLang };
};
