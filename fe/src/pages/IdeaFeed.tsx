import '../styles/feed.css'

interface IdeaCardProps {
  category: string
  categoryColor: 'blue' | 'green' | 'orange'
  title: string
  description: string
  author: string
  timeAgo: string
  views: string
  votes: number
  imageUrl: string
}

const ideas: IdeaCardProps[] = [
  {
    category: 'STUDENT SERVICES',
    categoryColor: 'blue',
    title: 'Extend Library Hours during Finals',
    description:
      'Proposal to keep the main library open 24/7 during exam weeks to support student study schedules.',
    author: 'Sarah Chen',
    timeAgo: '2 days ago',
    views: '1.2k views',
    votes: 452,
    imageUrl:
      'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    category: 'SUSTAINABILITY',
    categoryColor: 'green',
    title: 'Implement Solar Panels on Science Wing',
    description:
      "The Science Wing roof has optimal south-facing exposure. Installing solar panels could offset the building's energy consumption.",
    author: 'Dr. James Wilson',
    timeAgo: '5 days ago',
    views: '856 views',
    votes: 312,
    imageUrl:
      'https://images.pexels.com/photos/987544/pexels-photo-987544.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    category: 'FACILITIES',
    categoryColor: 'orange',
    title: 'Revise Cafeteria Coffee Vendor',
    description:
      'Current coffee vendor prices have increased while quality has decreased. Suggest reviewing new local vendors.',
    author: 'Emily Blunt',
    timeAgo: '1 week ago',
    views: '420 views',
    votes: 105,
    imageUrl:
      'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
]

function IdeaCard(props: IdeaCardProps) {
  const { category, categoryColor, title, description, author, timeAgo, views, votes, imageUrl } =
    props

  return (
    <article className="feed-card">
      <div className="feed-card__imageWrap">
        <img src={imageUrl} alt={title} className="feed-card__image" />
      </div>
      <div className="feed-card__body">
        <div className="feed-card__topRow">
          <span className={`feed-card__badge feed-card__badge--${categoryColor}`}>{category}</span>
          <button className="feed-card__chevronBtn" aria-label="Expand idea details">
            <span className="feed-card__chevron" />
          </button>
        </div>
        <h3 className="feed-card__title">{title}</h3>
        <p className="feed-card__description">{description}</p>
        <div className="feed-card__metaRow">
          <div className="feed-card__author">
            <span className="feed-card__avatar" aria-hidden="true" />
            <span className="feed-card__authorText">
              Posted by <strong>{author}</strong>
              <span className="feed-card__dot">·</span> {timeAgo}
            </span>
          </div>
          <div className="feed-card__views">{views}</div>
        </div>
      </div>
      <div className="feed-card__votes">
        <span className="feed-card__votesLabel">Votes</span>
        <div className="feed-card__votesValue">{votes}</div>
        <button className="feed-card__voteBtn" aria-label="Upvote idea" />
      </div>
    </article>
  )
}

export default function IdeaFeed() {
  return (
    <div className="feed">
      <aside className="feed-sidebar">
        <div className="feed-sidebar__brand">
          <div className="feed-sidebar__logo" />
          <div>
            <div className="feed-sidebar__brandName">UniIdeas</div>
            <div className="feed-sidebar__brandSub">Staff Portal</div>
          </div>
        </div>

        <nav className="feed-sidebar__nav">
          <button className="feed-sidebar__navItem feed-sidebar__navItem--active">Home Feed</button>
          <button className="feed-sidebar__navItem">My Ideas</button>
          <button className="feed-sidebar__navItem">Saved Ideas</button>
          <button className="feed-sidebar__navItem">Analytics</button>
        </nav>

        <div className="feed-sidebar__sectionLabel">Guidelines</div>

        <button className="feed-sidebar__navItem feed-sidebar__navItem--ghost">
          Submission Rules
        </button>

        <div className="feed-sidebar__spacer" />

        <button className="feed-sidebar__navItem feed-sidebar__navItem--ghost">Settings</button>

        <div className="feed-sidebar__profile">
          <div className="feed-sidebar__avatar" />
          <div>
            <div className="feed-sidebar__profileName">Prof. Smith</div>
            <div className="feed-sidebar__profileRole">Engineering Dept.</div>
          </div>
        </div>
      </aside>

      <main className="feed-main">
        <header className="feed-main__header">
          <div>
            <h1 className="feed-main__title">Idea Feed</h1>
            <p className="feed-main__subtitle">
              Browse and vote on improvement ideas from staff and students.
            </p>
          </div>
          <button className="feed-main__primaryBtn">+ Submit New Idea</button>
        </header>

        <section className="feed-main__controls">
          <div className="feed-main__search">
            <span className="feed-main__searchIcon" />
            <input
              className="feed-main__searchInput"
              placeholder="Search ideas by keyword..."
              type="text"
            />
          </div>

          <button className="feed-main__filterBtn">
            <span className="feed-main__filterIcon" />
            <span>Filter by Category</span>
            <span className="feed-main__filterCaret" />
          </button>
        </section>

        <nav className="feed-main__tabs">
          <button className="feed-main__tab feed-main__tab--active">Most Popular</button>
          <button className="feed-main__tab">Most Viewed</button>
          <button className="feed-main__tab">Latest</button>
        </nav>

        <section className="feed-main__list">
          {ideas.map((idea) => (
            <IdeaCard key={idea.title} {...idea} />
          ))}
        </section>
      </main>
    </div>
  )
}

