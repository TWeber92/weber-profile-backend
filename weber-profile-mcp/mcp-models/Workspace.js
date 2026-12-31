import { Slides } from "./Slides";

export class Workspace {
  #slides;
  #docs;
  #sheets;
  constructor() {
    this.#slides = Slides.from();
    this.#docs = Docs.from();
    this.#sheets = Sheets.from();
  }

  to() {
    return {
      slides: this.#slides.to(),
      docs: this.#docs.to(),
      sheets: this.#sheets.to(),
    };
  }

  static from(type) {
    return new Workspace().to()[type];
  }
}
