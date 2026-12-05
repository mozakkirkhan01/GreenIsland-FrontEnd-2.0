export interface LoadedCoverImage {
  dataUrl: string | null;
  /** True when the loaded image already includes full-bleed cover artwork (e.g. frontpage.jpg). */
  isFullPoster: boolean;
}

export class PdfImageLoader {
  private readonly coverBasePath = 'assets/img/covers';
  private cache = new Map<string, string | null>();

  async loadCoverImage(destinationName: string | null | undefined): Promise<string | null> {
    const res = await this.loadCover(destinationName);
    return res.dataUrl;
  }

  async loadCover(destinationName: string | null | undefined): Promise<LoadedCoverImage> {
    const slug = this.slugify(destinationName || '');
    const posterCandidates: string[] = [];

    if (slug) {
      posterCandidates.push(
        `${this.coverBasePath}/${slug}-poster.jpg`,
        `${this.coverBasePath}/${slug}-poster.png`,
        `${this.coverBasePath}/${slug}.jpg`,
        `${this.coverBasePath}/${slug}.png`,
      );
    }
    if (!slug || slug.includes('andaman')) {
      posterCandidates.push(`${this.coverBasePath}/frontpage.jpg`, `${this.coverBasePath}/frontpage.png`);
    }

    for (const path of posterCandidates) {
      const dataUrl = await this.tryLoad(path);
      if (dataUrl) return { dataUrl, isFullPoster: true };
    }

    for (const path of [`${this.coverBasePath}/frontpage.jpg`, `${this.coverBasePath}/default.jpg`, `${this.coverBasePath}/default.png`]) {
      const dataUrl = await this.tryLoad(path);
      if (dataUrl) return { dataUrl, isFullPoster: true };
    }

    return { dataUrl: null, isFullPoster: false };
  }

  /**
   * Loads the active company logo configured on the Company page (/admin/company) first,
   * falling back to bundled local assets if remote fetch fails (e.g. static CORS).
   */
  async loadCompanyLogo(baseUrl: string, logoPngPath?: string | null, logoPath?: string | null): Promise<string | null> {
    const cleanBase = (baseUrl || '').replace(/\/+$/, '');
    const remoteUrls = [logoPngPath, logoPath]
      .map(p => (p || '').trim())
      .filter(Boolean)
      .map(p => (/^https?:\/\//i.test(p) ? p : `${cleanBase}/${p.replace(/^\/+/, '')}`));

    for (const url of [...remoteUrls, 'assets/img/greenlogo.png', 'assets/img/greenlogosize.png']) {
      const dataUrl = await this.tryLoad(url);
      if (dataUrl) return dataUrl;
    }
    return null;
  }

  async loadLogo(): Promise<string | null> {
    return this.loadCompanyLogo('');
  }

  private async tryLoad(path: string): Promise<string | null> {
    if (this.cache.has(path)) return this.cache.get(path)!;
    try {
      const response = await fetch(path);
      if (!response.ok) {
        this.cache.set(path, null);
        return null;
      }
      const blob = await response.blob();
      const dataUrl = await this.blobToDataUrl(blob);
      this.cache.set(path, dataUrl);
      return dataUrl;
    } catch {
      this.cache.set(path, null);
      return null;
    }
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
}
