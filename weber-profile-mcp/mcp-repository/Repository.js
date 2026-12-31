export class Repository {
  constructor(github) {
    this.#github = github;
  }

  #github;

  async getDocumentation(repository) {
    const endpoint = `/repos/TWeber92/${repository}/readme`;
    return await this.#github.GET(endpoint);
  }
}
