const IdeaDetails = () => {
  return (
    <div className="bg-background-light dark:bg-background-dark text-[#111318] dark:text-white font-display overflow-x-hidden min-h-screen">
      <div className="relative flex min-h-screen w-full flex-col">
        {/* Top Navigation */}
        <header className="sticky top-0 z-50 flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#f0f2f4] dark:border-b-gray-800 bg-white dark:bg-[#1a202c] px-10 py-3">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4 text-[#111318] dark:text-white">
              <div className="size-8 text-primary">
                <svg
                  className="h-full w-full"
                  fill="none"
                  viewBox="0 0 48 48"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M39.5563 34.1455V13.8546C39.5563 15.708 36.8773 17.3437 32.7927 18.3189C30.2914 18.916 27.263 19.2655 24 19.2655C20.737 19.2655 17.7086 18.916 15.2073 18.3189C11.1227 17.3437 8.44365 15.708 8.44365 13.8546V34.1455C8.44365 35.9988 11.1227 37.6346 15.2073 38.6098C17.7086 39.2069 20.737 39.5564 24 39.5564C27.263 39.5564 30.2914 39.2069 32.7927 38.6098C36.8773 37.6346 39.5563 35.9988 39.5563 34.1455Z"
                    fill="currentColor"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.4485 13.8519C10.4749 13.9271 10.6203 14.246 11.379 14.7361C12.298 15.3298 13.7492 15.9145 15.6717 16.3735C18.0007 16.9296 20.8712 17.2655 24 17.2655C27.1288 17.2655 29.9993 16.9296 32.3283 16.3735C34.2508 15.9145 35.702 15.3298 36.621 14.7361C37.3796 14.246 37.5251 13.9271 37.5515 13.8519C37.5287 13.7876 37.4333 13.5973 37.0635 13.2931C36.5266 12.8516 35.6288 12.3647 34.343 11.9175C31.79 11.0295 28.1333 10.4437 24 10.4437C19.8667 10.4437 16.2099 11.0295 13.657 11.9175C12.3712 12.3647 11.4734 12.8516 10.9365 13.2931C10.5667 13.5973 10.4713 13.7876 10.4485 13.8519ZM37.5563 18.7877C36.3176 19.3925 34.8502 19.8839 33.2571 20.2642C30.5836 20.9025 27.3973 21.2655 24 21.2655C20.6027 21.2655 17.4164 20.9025 14.7429 20.2642C13.1498 19.8839 11.6824 19.3925 10.4436 18.7877V34.1275C10.4515 34.1545 10.5427 34.4867 11.379 35.027C12.298 35.6207 13.7492 36.2054 15.6717 36.6644C18.0007 37.2205 20.8712 37.5564 24 37.5564C27.1288 37.5564 29.9993 37.2205 32.3283 36.6644C34.2508 36.2054 35.702 35.6207 36.621 35.027C37.4573 34.4867 37.5485 34.1546 37.5563 34.1275V18.7877ZM41.5563 13.8546V34.1455C41.5563 36.1078 40.158 37.5042 38.7915 38.3869C37.3498 39.3182 35.4192 40.0389 33.2571 40.5551C30.5836 41.1934 27.3973 41.5564 24 41.5564C20.6027 41.5564 17.4164 41.1934 14.7429 40.5551C12.5808 40.0389 10.6502 39.3182 9.20848 38.3869C7.84205 37.5042 6.44365 36.1078 6.44365 34.1455L6.44365 13.8546C6.44365 12.2684 7.37223 11.0454 8.39581 10.2036C9.43325 9.3505 10.8137 8.67141 12.343 8.13948C15.4203 7.06909 19.5418 6.44366 24 6.44366C28.4582 6.44366 32.5797 7.06909 35.657 8.13948C37.1863 8.67141 38.5667 9.3505 39.6042 10.2036C40.6278 11.0454 41.5563 12.2684 41.5563 13.8546Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <h2 className="text-[#111318] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                UniIdeas
              </h2>
            </div>
            <nav className="hidden items-center gap-9 md:flex">
              <a
                className="text-[#111318] dark:text-gray-200 text-sm font-medium leading-normal hover:text-primary transition-colors"
                href="#"
              >
                Home
              </a>
              <a className="text-primary text-sm font-medium leading-normal" href="#">
                Ideas
              </a>
              <a
                className="text-[#111318] dark:text-gray-200 text-sm font-medium leading-normal hover:text-primary transition-colors"
                href="#"
              >
                Submit Idea
              </a>
            </nav>
          </div>
          <div className="flex flex-1 justify-end gap-8">
            <label className="flex min-w-40 max-w-64 flex-col !h-10">
              <div className="flex h-full w-full flex-1 items-stretch rounded-lg">
                <div className="flex items-center justify-center rounded-l-lg border-r-0 border-none bg-[#f0f2f4] pl-4 text-[#616f89] dark:bg-gray-800">
                  <span className="material-symbols-outlined text-[20px]">search</span>
                </div>
                <input
                  className="form-input flex h-full w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg rounded-l-none border-l-0 border-none bg-[#f0f2f4] px-4 pl-2 text-base font-normal leading-normal text-[#111318] placeholder:text-[#616f89] focus:border-none focus:outline-0 focus:ring-0 dark:bg-gray-800 dark:text-white"
                  placeholder="Search ideas..."
                />
              </div>
            </label>
            <div
              className="size-10 cursor-pointer rounded-full bg-cover bg-center bg-no-repeat ring-2 ring-white dark:ring-gray-800"
              style={{
                backgroundImage:
                  'url("https://lh3.googleusercontent.com/aida-public/AB6AXuABLwJwhAU5HaZBqegFz2CCEkzIBQzt2rGzxeS2ZXMRnuCDh0cnAxR3NuAU67Mgp0ESnOwG-Fj57F1mzNUwW0Zkpt_M_NKgZxTyGAjQ-2PcUUANpOOXSZR1_ieFg-TU_n0r4POUj52pFIVkidp2WfQnB0kbJQqFYoGpivhJ-V-nSUcn32P5poCUhc1a6AsOyo39fhFK_i50n2fQjKcIoExb25PhXhYRQVHBi2wN1P29CUUG5EmdGGXeRq_d038-TQWJ2szh1kxizOWA")',
              }}
              aria-hidden="true"
            />
          </div>
        </header>

        {/* Main Layout */}
        <div className="layout-container flex h-full grow flex-col py-8">
          <div className="flex flex-1 justify-center px-4 md:px-12 lg:px-40">
            <div className="layout-content-container flex flex-1 max-w-[960px] flex-col">
              {/* Breadcrumbs */}
              <div className="flex flex-wrap gap-2 px-4 pb-2">
                <a
                  className="text-base font-medium leading-normal text-[#616f89] hover:text-primary transition-colors"
                  href="#"
                >
                  Home
                </a>
                <span className="text-base font-medium leading-normal text-[#616f89]">/</span>
                <a
                  className="text-base font-medium leading-normal text-[#616f89] hover:text-primary transition-colors"
                  href="#"
                >
                  Ideas
                </a>
                <span className="text-base font-medium leading-normal text-[#616f89]">/</span>
                <a
                  className="text-base font-medium leading-normal text-[#616f89] hover:text-primary transition-colors"
                  href="#"
                >
                  Facilities
                </a>
                <span className="text-base font-medium leading-normal text-[#616f89]">/</span>
                <span className="text-base font-medium leading-normal text-[#111318] dark:text-gray-300">
                  Idea Details
                </span>
              </div>

              {/* Idea Header Content */}
              <main className="mb-8 rounded-xl border border-[#f0f2f4] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1a202c] md:p-10">
                {/* Chips */}
                <div className="mb-6 flex flex-wrap gap-3">
                  <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-primary/10 pl-4 pr-4">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      category
                    </span>
                    <p className="text-sm font-medium leading-normal text-primary">Facilities</p>
                  </div>
                  <div className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-[#f0f2f4] pl-4 pr-4 dark:bg-gray-700">
                    <p className="text-sm font-medium leading-normal text-[#111318] dark:text-white">
                      Under Review
                    </p>
                  </div>
                </div>

                {/* Title */}
                <h1 className="mb-6 text-3xl font-bold leading-tight tracking-[-0.033em] text-[#111318] dark:text-white md:text-4xl">
                  Upgrade Library Study Zones with Soundproofing
                </h1>

                {/* Author Info */}
                <div className="mb-8 flex items-center gap-4 border-b border-[#f0f2f4] pb-8 dark:border-gray-700">
                  <div
                    className="h-14 w-14 rounded-full bg-cover bg-center"
                    style={{
                      backgroundImage:
                        'url("https://lh3.googleusercontent.com/aida-public/AB6AXuA9uo3zz5VfnemfrBOQm2wavw6sbi59S5EiPmLPBIwOWSV4jo3v7H-_raJ9YLZjbesoHbYm4ZS1YBfVJbWSykab2bCFCE96xBGqlhhcFzjnhzOP8j82M2Y0rbsUQP2XtVx9oZMmvjU1R-7LqZwNxTe6ovnNn5yosZtekTKV2-W164_lPCvPxdigH8O3Xwut07j1AH5NlHboov_CfqWGrvkYwnQ32xfv6l6GFCyQHN6wpyoL6oM3kuxF3eG6cOnJUUz8OnJBiGrxHqDk")',
                    }}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col justify-center">
                    <p className="text-base font-medium leading-normal text-[#111318] dark:text-white">
                      Sarah Jenkins (Staff)
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-normal leading-normal text-[#616f89]">
                        Posted on Oct 24, 2023
                      </p>
                      <span className="text-xs text-[#616f89]">•</span>
                      <p className="text-sm font-normal leading-normal text-[#616f89]">2 days ago</p>
                    </div>
                  </div>
                </div>

                {/* Description Body */}
                <div className="prose max-w-none font-body text-base leading-relaxed text-[#111318] dark:prose-invert dark:text-gray-300">
                  <p className="mb-4">
                    The current study rooms on the 3rd floor are not soundproof enough for effective
                    group work. Students often complain about noise bleed between rooms, which
                    disrupts focused study sessions and collaborative projects alike.
                  </p>
                  <p className="mb-4">
                    I propose we install acoustic panels and upgrade the door seals in rooms
                    301-305. This relatively low-cost intervention could significantly improve the
                    usability of these spaces. We have received feedback from over 50 students this
                    semester alone citing noise as a primary reason for leaving the library early.
                  </p>
                  <p>
                    Similar upgrades were performed in the Engineering building last year and
                    resulted in a 40% increase in room bookings. I believe we can achieve similar
                    results here.
                  </p>
                </div>

                {/* Attachment */}
                <div className="mb-10 mt-8 flex flex-wrap gap-4">
                  <button className="group flex items-center gap-3 rounded-lg border border-transparent bg-[#f0f2f4] px-4 py-3 transition-colors hover:border-primary/20 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700">
                    <div className="rounded-md bg-white p-2 text-primary shadow-sm group-hover:text-primary dark:bg-gray-700">
                      <span className="material-symbols-outlined">description</span>
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="text-sm font-medium text-[#111318] dark:text-white">
                        Project_Proposal_v2.pdf
                      </span>
                      <span className="text-xs text-[#616f89]">2.4 MB • PDF Document</span>
                    </div>
                    <span className="material-symbols-outlined ml-2 text-[#616f89] group-hover:text-primary">
                      download
                    </span>
                  </button>
                </div>

                {/* Engagement Bar */}
                <div className="flex flex-col items-start justify-between gap-6 border-t border-[#f0f2f4] pt-6 text-sm text-[#616f89] dark:border-gray-700 sm:flex-row sm:items-center">
                  {/* Voting */}
                  <div className="flex items-center gap-4">
                    <button
                      className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      <span className="material-symbols-outlined text-[20px]">thumb_up</span>
                      <span>45</span>
                    </button>
                    <button className="flex items-center gap-2 rounded-full border border-[#dce0e5] bg-white px-5 py-2.5 font-bold text-[#111318] hover:bg-gray-50 transition-colors dark:border-gray-600 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-800">
                      <span className="material-symbols-outlined text-[20px]">thumb_down</span>
                      <span>2</span>
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#616f89] transition-colors hover:bg-[#f0f2f4] hover:text-[#111318] dark:hover:bg-gray-800 dark:hover:text-white">
                      <span className="material-symbols-outlined text-[20px]">share</span>
                      <span>Share</span>
                    </button>
                    <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#616f89] transition-colors hover:bg-[#f0f2f4] hover:text-red-600 dark:hover:bg-gray-800">
                      <span className="material-symbols-outlined text-[20px]">flag</span>
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              </main>

              {/* Comments Section */}
              <section className="flex flex-col gap-6">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xl font-bold leading-tight text-[#111318] dark:text-white">
                    Discussion (3)
                  </h3>
                </div>

                {/* Comment Form */}
                <div className="rounded-xl border border-[#f0f2f4] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1a202c]">
                  <div className="flex gap-4">
                    <div
                      className="hidden h-10 w-10 shrink-0 rounded-full bg-cover bg-center bg-no-repeat sm:block"
                      style={{
                        backgroundImage:
                          'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDx6dad0tCB6YnB_ORxuY4nsgOM6W2ha_wHmAPIohegfpeYtlRd3rEcc-2JWalO5gXxrOvAfMCN8QX7L3-9Yha2ncaD7KKvrgt_t6TXAsJuVnyAvDzPZ83z8pnaAqyMTzv4l6EB5HA9bppr6ZAabWf7YQTtApvaJFJPKs5ZGVptCyrxHyoJGDSLhhcRpkKEpLp4fwqIjXC6WOowAfIFo_FBR8YFnMAwjWFTJVbbtxZtTLWYONuAUnSO22ccaz41RYF85zWStkEts9F7")',
                      }}
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <textarea
                        className="mb-4 min-h-[100px] w-full resize-y rounded-lg border-none bg-[#f0f2f4] p-4 text-sm text-[#111318] placeholder:text-[#616f89] focus:ring-2 focus:ring-primary dark:bg-gray-800 dark:text-white"
                        placeholder="Add to the discussion..."
                      />
                      <div className="flex items-center justify-between">
                        <label className="flex cursor-pointer select-none items-center gap-2">
                          <input
                            className="h-4 w-4 rounded border-gray-300 bg-white text-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-700"
                            type="checkbox"
                          />
                          <span className="text-sm font-medium text-[#616f89]">
                            Post Anonymously
                          </span>
                        </label>
                        <button className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700">
                          Post Comment
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comment List */}
                <div className="flex flex-col gap-4">
                  {/* Comment 1 */}
                  <div className="rounded-xl border border-[#f0f2f4] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1a202c]">
                    <div className="flex gap-4">
                      <div
                        className="h-10 w-10 shrink-0 rounded-full bg-cover bg-center bg-no-repeat"
                        style={{
                          backgroundImage:
                            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBeZORKwsMaFlbchiJtoFSWwJdnJHGRwv6i53iAhR-VyryPB3Bo9sruaRJ4KuQMwafLDb7kKTzVdCFbi6ZoIjR-KoFUaBbIrntd9M6Q857NoXvr1usoRPbKUawvRm30z092I_edZh33Gt6iE8xX-OFf0KKpC_8wWUEzS1009iGWskdS00Jf2YP85v-dn-2FEySMo_6f55oUScqdC0kBQtU8yPlJpIOLALilyDooO5TeaTtqRTnbFZqHpdv75HsUTyjmdFtpRAdT0eo9")',
                        }}
                        aria-hidden="true"
                      />
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-baseline justify-between">
                          <p className="text-sm font-semibold text-[#111318] dark:text-white">
                            Michael Chen
                            <span className="ml-1 font-normal text-[#616f89]">(Student)</span>
                          </p>
                          <p className="text-xs text-[#616f89]">Yesterday</p>
                        </div>
                        <p className="text-sm leading-normal text-[#111318] dark:text-gray-300">
                          Great idea, I struggle with this daily. The noise from the hallway is also
                          an issue, maybe the door seals will help with that too?
                        </p>
                        <div className="mt-2 flex items-center gap-4 text-xs font-medium text-[#616f89]">
                          <button className="flex items-center gap-1 hover:text-primary">
                            <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                            Like (5)
                          </button>
                          <button className="hover:text-primary">Reply</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comment 2 (Anonymous) */}
                  <div className="rounded-xl border border-[#f0f2f4] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1a202c]">
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f0f2f4] text-[#616f89] dark:bg-gray-700">
                        <span className="material-symbols-outlined text-[20px]">person</span>
                      </div>
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-baseline justify-between">
                          <p className="text-sm font-medium italic text-[#616f89] dark:text-gray-400">
                            Anonymous User
                          </p>
                          <p className="text-xs text-[#616f89]">5 hours ago</p>
                        </div>
                        <p className="text-sm leading-normal text-[#111318] dark:text-gray-300">
                          Budget might be an issue given the recent cuts to the facility maintenance
                          fund. Has this been costed out yet?
                        </p>
                        <div className="mt-2 flex items-center gap-4 text-xs font-medium text-[#616f89]">
                          <button className="flex items-center gap-1 hover:text-primary">
                            <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                            Like (12)
                          </button>
                          <button className="hover:text-primary">Reply</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comment 3 */}
                  <div className="rounded-xl border border-[#f0f2f4] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1a202c]">
                    <div className="flex gap-4">
                      <div
                        className="h-10 w-10 shrink-0 rounded-full bg-cover bg-center bg-no-repeat"
                        style={{
                          backgroundImage:
                            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCFsCnOn-G1v-DLVBznt-ae1Zo1bd-o1vXJQ5H3tzpexrmulBNJpqOUWkv6eBiAZTmNgmQ2Q7q_6XV7N_eD5kCGOLSjG9Qh7AFo6RL8lc61FuVX3sRzSg_IySgZSX-lhjTjHO26odAd5ulguQy9SDh-MTuUsieuXk7RD8OKln7ROf76rlGwznu_KDAHuqYeX8UJTRVkW3XOOG0roC1bsHAADeDZKJiCev-v5E1iG_uLl0d0K8FqaKbbDNxV6uNPed99SbSHz-Y-ZXjG")',
                        }}
                        aria-hidden="true"
                      />
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[#111318] dark:text-white">
                              Sarah Jenkins
                            </p>
                            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                              Author
                            </span>
                          </div>
                          <p className="text-xs text-[#616f89]">2 hours ago</p>
                        </div>
                        <p className="text-sm leading-normal text-[#111318] dark:text-gray-300">
                          Yes, the initial quote fits within the Q4 discretionary budget. I&apos;ve
                          attached the breakdown in the proposal PDF above!
                        </p>
                        <div className="mt-2 flex items-center gap-4 text-xs font-medium text-[#616f89]">
                          <button className="flex items-center gap-1 hover:text-primary">
                            <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                            Like (3)
                          </button>
                          <button className="hover:text-primary">Reply</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Space */}
                <div className="h-20" />
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default IdeaDetails

