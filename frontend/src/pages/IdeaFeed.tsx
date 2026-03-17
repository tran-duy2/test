import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SubmitIdea from './SubmitIdea'

const IdeaFeed = () => {
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="font-display bg-background-light dark:bg-background-dark text-[#111318] dark:text-white">
      <div className="relative flex h-screen w-full overflow-hidden">
        {/* SideNavBar */}
        <div className="w-64 flex-none hidden md:flex flex-col justify-between border-r border-[#dbdfe6] dark:border-gray-800 bg-white dark:bg-[#1a202c] p-4 h-full">
          <div className="flex flex-col gap-6">
            {/* Branding */}
            <div className="flex gap-3 items-center px-2">
              <div className="bg-primary flex items-center justify-center rounded-lg size-10 text-white">
                <span className="material-symbols-outlined text-[28px]">school</span>
              </div>
              <div className="flex flex-col">
                <h1 className="text-[#111318] dark:text-white text-lg font-bold leading-none">
                  UniIdeas
                </h1>
                <p className="text-[#616f89] dark:text-gray-400 text-xs font-normal leading-normal">
                  Staff Portal
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex flex-col gap-2">
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary dark:bg-primary/20 dark:text-blue-300" href="#">
                <span className="material-symbols-outlined" data-weight="fill">
                  home
                </span>
                <p className="text-sm font-medium leading-normal">Home Feed</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" href="#">
                <span className="material-symbols-outlined">lightbulb</span>
                <p className="text-sm font-medium leading-normal">My Ideas</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" href="#">
                <span className="material-symbols-outlined">bookmark</span>
                <p className="text-sm font-medium leading-normal">Saved Ideas</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" href="#">
                <span className="material-symbols-outlined">bar_chart</span>
                <p className="text-sm font-medium leading-normal">Analytics</p>
              </a>
              <div className="h-px bg-gray-200 dark:bg-gray-700 my-2 mx-3" />
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" href="#">
                <span className="material-symbols-outlined">policy</span>
                <p className="text-sm font-medium leading-normal">Guidelines</p>
              </a>
            </div>
          </div>

          {/* Profile & Settings */}
          <div className="flex flex-col gap-2">
            <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#616f89] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" href="#">
              <span className="material-symbols-outlined">settings</span>
              <p className="text-sm font-medium leading-normal">Settings</p>
            </a>
            <div className="flex items-center gap-3 px-3 py-3 rounded-lg border border-[#dbdfe6] dark:border-gray-700 bg-gray-50 dark:bg-gray-800 mt-2">
              <div
                className="bg-center bg-no-repeat bg-cover rounded-full size-10 border border-gray-200"
                style={{
                  backgroundImage:
                    'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBDyHvEBJA1H8CnwXIo8XusROUFTNslIBtRwVijNXeUALdI7yJVtjzI51lNd0NzyKY8W9ORtURNneb1bszIFfUArHcKI03sygmGOCLoGurWWPEqVgTEgKuyUCgkCYoAOprb1hikKRTDSrcSAtmCN4igrXNQF6aU5q0Uye7O_Q5n5ocRC1f9NuOYNy5Mm-vyWK9BeyMcFYLsVIvB7SiNqqvf76OxI2gDQFTe-ltQK9zHg5A-WrcK0eoFxe_BuNEYWlZNgavnlGKcqbfY")',
                }}
              />
              <div className="flex flex-col overflow-hidden">
                <p className="text-[#111318] dark:text-white text-sm font-medium leading-tight truncate">
                  Prof. Smith
                </p>
                <p className="text-[#616f89] dark:text-gray-400 text-xs font-normal leading-normal truncate">
                  Engineering Dept.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Scroll Area */}
        <div className="flex-1 h-full overflow-y-auto bg-background-light dark:bg-background-dark scroll-smooth">
          <div className="flex justify-center p-4 md:p-10 w-full">
            <div className="flex flex-col max-w-[960px] w-full gap-8">
              {/* Page Heading & Actions */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[#111318] dark:text-white text-3xl font-bold leading-tight">
                    Idea Feed
                  </h2>
                  <p className="text-[#616f89] dark:text-gray-400 text-sm font-normal">
                    Browse and vote on improvement ideas from staff and students.
                  </p>
                </div>
                <button
                  className="flex shrink-0 items-center justify-center rounded-lg h-10 px-5 bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-sm transition-colors gap-2"
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>Submit New Idea</span>
                </button>
              </div>

              {/* Search & Filter Bar */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="col-span-1 md:col-span-8 relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    search
                  </span>
                  <input
                    className="w-full h-12 rounded-lg pl-12 pr-4 bg-white dark:bg-[#1a202c] border border-[#dbdfe6] dark:border-gray-700 text-[#111318] dark:text-white placeholder:text-[#616f89] focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    placeholder="Search ideas by keyword..."
                  />
                </div>
                <div className="col-span-1 md:col-span-4 relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    filter_list
                  </span>
                  <select
                    className="w-full h-12 rounded-lg pl-12 pr-10 bg-white dark:bg-[#1a202c] border border-[#dbdfe6] dark:border-gray-700 text-[#111318] dark:text-white appearance-none cursor-pointer focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    defaultValue=""
                  >
                    <option disabled value="">
                      Filter by Category
                    </option>
                    <option value="facilities">Facilities</option>
                    <option value="academic">Academic</option>
                    <option value="student-life">Student Life</option>
                    <option value="technology">Technology</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    expand_more
                  </span>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-[#dbdfe6] dark:border-gray-700">
                <div className="flex gap-8">
                  <button className="relative pb-4 px-1 text-primary dark:text-blue-400 text-sm font-bold transition-colors">
                    Most Popular
                    <div className="absolute bottom-0 left-0 h-[3px] w-full rounded-t-full bg-primary" />
                  </button>
                  <button className="relative pb-4 px-1 text-[#616f89] dark:text-gray-400 hover:text-[#111318] dark:hover:text-gray-200 text-sm font-bold transition-colors">
                    Most Viewed
                  </button>
                  <button className="relative pb-4 px-1 text-[#616f89] dark:text-gray-400 hover:text-[#111318] dark:hover:text-gray-200 text-sm font-bold transition-colors">
                    Latest
                  </button>
                  <button className="relative pb-4 px-1 text-[#616f89] dark:text-gray-400 hover:text-[#111318] dark:hover:text-gray-200 text-sm font-bold transition-colors">
                    Latest Comments
                  </button>
                </div>
              </div>

              {/* Idea Cards Feed */}
              <div className="flex flex-col gap-5">
                {/* Card 1 */}
                <div className="flex flex-col md:flex-row bg-white dark:bg-[#1a202c] rounded-xl shadow-sm border border-[#dbdfe6]/50 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                  <div
                    className="w-full md:w-48 h-48 md:h-auto bg-cover bg-center shrink-0"
                    style={{
                      backgroundImage:
                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAxilOeVHtv54zYKLz3vdVLmyBqC5LuvpWCgatrQUgpFrBJOC3OhfEBR-dmJeO-NsiL2l7vlTF-zZ0Aztb-llyz5i8LRUrIongPBFB2rToqVHpTJMo4v3K89illvStpVDjkI1Y4qnf3gotsaRGRt2b_MmQaGqL-Im6nedIDgVyONQsuMaOy1bgoT1d0MDWt5T-C6ZuxzRqVesOwAGc-JwHxUBCkjMyceqcajRwFhbemKliX1DZKAtDULIMV_hq0M-gZ7Gya7DnYPjJ6')",
                    }}
                  />
                  <div className="flex flex-1 flex-col p-5 md:p-6 justify-between gap-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide">
                          Student Services
                        </span>
                        <div className="flex items-center gap-1 text-[#616f89] dark:text-gray-500 text-xs font-medium">
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                          <span>1.2k views</span>
                        </div>
                      </div>
                      <h3 className="text-[#111318] dark:text-white text-lg md:text-xl font-bold leading-tight mb-2 hover:text-primary cursor-pointer transition-colors">
                        Extend Library Hours during Finals
                      </h3>
                      <p className="text-[#616f89] dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        Proposal to keep the main library open 24/7 during exam weeks to support
                        student study schedules. Currently, closing at midnight causes overcrowding
                        in dorm study rooms.
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4 mt-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="size-6 rounded-full bg-cover bg-center"
                          style={{
                            backgroundImage:
                              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuApBPqSEzQHOLD9t6oIcoATLTyOrdmdCBnb5lQAVkfCVDytY14K0wqDsjwS53exQOGKRw8ma6J3AoWgqn7VkFwNK3NsgqzB1FivrM6W3KgYLfOcpD7hd2qtvD7rDQRd1eUXqVLLcDw5t-LK7375VXNhiZyA02Fkd7IoKzB6SHTHTshwbEDmZiwiGzFQt5s-1yDrKVlapc0jBgaW3xqfCrkbMt9voaDn9PmDboTL_4OECcj8q07OxSKXYEc6sE5sOCxJLnhXlrJEUV0o')",
                          }}
                        />
                        <p className="text-xs text-[#616f89] dark:text-gray-400">
                          Posted by{' '}
                          <span className="font-semibold text-[#111318] dark:text-gray-200">
                            Sarah Chen
                          </span>{' '}
                          • 2 days ago
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center p-4 md:w-24 bg-gray-50 dark:bg-gray-800/50 border-t md:border-t-0 md:border-l border-[#dbdfe6]/50 dark:border-gray-700 gap-2">
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-primary">
                        expand_less
                      </span>
                    </button>
                    <span className="text-lg font-bold text-[#111318] dark:text-white">452</span>
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-red-500">
                        expand_more
                      </span>
                    </button>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="flex flex-col md:flex-row bg-white dark:bg-[#1a202c] rounded-xl shadow-sm border border-[#dbdfe6]/50 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                  <div
                    className="w-full md:w-48 h-48 md:h-auto bg-cover bg-center shrink-0"
                    style={{
                      backgroundImage:
                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDJdZOuJVdR3IFQjh1ZcsPEE07mWztLoECcFGDy0RN8CNXN_rDnBbniruuQ1giuBEBHKypXrvMwP74ZgR_GVkR7iUEmsnCa5ncWeRRq6JLnSNifOcu_G6WVtm9afez0bLQjD8kkZqOCdiRzY45wOAgIIIyXNZl9Nj8tpKUuqM81pRG5nn7X7vqeJFFoXHeB2sVZ2I-P2Y0z29YSls0aLw-MiqfgsXu8yjlDHCFEeONMAHtuHBuFFBRXZ5JV3EAoF025Oi8Fpx0vDcz4')",
                    }}
                  />
                  <div className="flex flex-1 flex-col p-5 md:p-6 justify-between gap-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide">
                          Sustainability
                        </span>
                        <div className="flex items-center gap-1 text-[#616f89] dark:text-gray-500 text-xs font-medium">
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                          <span>856 views</span>
                        </div>
                      </div>
                      <h3 className="text-[#111318] dark:text-white text-lg md:text-xl font-bold leading-tight mb-2 hover:text-primary cursor-pointer transition-colors">
                        Implement Solar Panels on Science Wing
                      </h3>
                      <p className="text-[#616f89] dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        The Science Wing roof has optimal south-facing exposure. Installing solar
                        panels could offset 30% of the building&apos;s energy consumption and serve
                        as a live lab for students.
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4 mt-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="size-6 rounded-full bg-cover bg-center"
                          style={{
                            backgroundImage:
                              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuATwxiju-43kuHk4nU6cd6RfKooZ4detHOv44q3bSAm-sllSWqffBQ4icP1pIkLsVGVUCSteRbM5lNsI0hdhLijZKa60JXP-fdP5dLflPYKZNZWiTX_dweom8twTj4iMwdhCXZNaikhi_WMF_StqtK8Of9otuHkFzSc2kmpmlnvBofFzT-vHjIq6t4N-na00f_jeju5QuH-FkCE6tfPpPWsuvydXGZg4PYWjB610VcJfxTK6B68Kg0x64oPJjz0ZRardZlwYldkBdFc')",
                          }}
                        />
                        <p className="text-xs text-[#616f89] dark:text-gray-400">
                          Posted by{' '}
                          <span className="font-semibold text-[#111318] dark:text-gray-200">
                            Dr. James Wilson
                          </span>{' '}
                          • 5 days ago
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center p-4 md:w-24 bg-gray-50 dark:bg-gray-800/50 border-t md:border-t-0 md:border-l border-[#dbdfe6]/50 dark:border-gray-700 gap-2">
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-primary">
                        expand_less
                      </span>
                    </button>
                    <span className="text-lg font-bold text-[#111318] dark:text-white">312</span>
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-red-500">
                        expand_more
                      </span>
                    </button>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="flex flex-col md:flex-row bg-white dark:bg-[#1a202c] rounded-xl shadow-sm border border-[#dbdfe6]/50 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                  <div
                    className="w-full md:w-48 h-48 md:h-auto bg-cover bg-center shrink-0"
                    style={{
                      backgroundImage:
                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDNfDMU6bYygxIllGhxOliSe52M3wTMvlqRuo1NAdfu4c5EpgTmKXarOuOR6i2NlkOuX89YzMok-pZamUzpQQTxtRffTwy7tNwT5obj_tSql4zb-_DO7WDdQACehGKWa4PeZ7Pq62VBH5hdkDTWkauayLQ1pztcToSuCcIWlBn1wvcZajO6oqJqbbm1K_DkNnLTkozA-J4ynwGiZKW1x-79V0U1w4mbMm1qobUMGBtIDRhe-HUKqoFQuR14Q2HTticaonMaRuQPIfSC')",
                    }}
                  />
                  <div className="flex flex-1 flex-col p-5 md:p-6 justify-between gap-4">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide">
                          Facilities
                        </span>
                        <div className="flex items-center gap-1 text-[#616f89] dark:text-gray-500 text-xs font-medium">
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                          <span>420 views</span>
                        </div>
                      </div>
                      <h3 className="text-[#111318] dark:text-white text-lg md:text-xl font-bold leading-tight mb-2 hover:text-primary cursor-pointer transition-colors">
                        Revise Cafeteria Coffee Vendor
                      </h3>
                      <p className="text-[#616f89] dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        The current coffee vendor has raised prices by 15% while quality has
                        decreased. Suggesting we open a tender for local roasters to bid for the
                        cafeteria spot.
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4 mt-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="size-6 rounded-full bg-cover bg-center"
                          style={{
                            backgroundImage:
                              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuC13-JWdbYN4aJ3cnnrz3LhcJGP6nyFiSc0w3efj2cBuAwdv8CaMqlqM6Dvp5w-3VhYSTSa9r3y9lCePt5aKNkcOXQ_MVd8m_QlIqfEGhOA4gOqAfpfM-awXtsWuGkPdPVG5kBZls7sZRGN4N3jT_ByXEYpR4tvoKhQVWOIndcF2gEodfxTi6JJF2ikGyTIqcF9n6Gt21Ltq5-pq62L4LCAtSE4KyrEP31SKRRdu9tEEen31u5cQ_M-eXbkVGo8ZghJZfnSbTbQA9N5')",
                          }}
                        />
                        <p className="text-xs text-[#616f89] dark:text-gray-400">
                          Posted by{' '}
                          <span className="font-semibold text-[#111318] dark:text-gray-200">
                            Emily Blunt
                          </span>{' '}
                          • 1 week ago
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center p-4 md:w-24 bg-gray-50 dark:bg-gray-800/50 border-t md:border-t-0 md:border-l border-[#dbdfe6]/50 dark:border-gray-700 gap-2">
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-primary">
                        expand_less
                      </span>
                    </button>
                    <span className="text-lg font-bold text-[#111318] dark:text-white">105</span>
                    <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-[#616f89] dark:text-gray-400 transition-colors group">
                      <span className="material-symbols-outlined text-[24px] group-hover:text-red-500">
                        expand_more
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <SubmitIdea
            onCancel={() => setShowSubmitModal(false)}
            onAgree={() => {
              setShowSubmitModal(false)
              navigate('/ideas/new')
            }}
          />
        </div>
      )}
    </div>
  )
}

export default IdeaFeed
