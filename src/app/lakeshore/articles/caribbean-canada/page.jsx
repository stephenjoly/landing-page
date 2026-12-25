import Link from 'next/link'
import Image from 'next/image'
import Article, {
  article,
} from '@/app/articles/what-i-learned-from-the-2025-caribbean-canada-leader-dialogue/page.mdx'
import { formatDate } from '@/lib/formatDate'
import './article.css'

export const metadata = {
  title: article.title,
  description: article.description,
}

function Reader({ article, children }) {
  return (
    <article className="lakeInner lakeWidth lakeArticle">
      <header>
        <div>
          <Link href="/lakeshore#writing">← Writing &amp; speaking</Link>
          <time dateTime={article.date}>{formatDate(article.date)}</time>
        </div>
        <h1>{article.title}</h1>
        <p>By {article.author}</p>
      </header>
      <div className="readingCopy">{children}</div>
    </article>
  )
}

function Photo({ src, alt }) {
  return <Image src={src} alt={alt} sizes="(max-width: 636px) 94vw, 600px" />
}

export default function Dialogue() {
  return <Article components={{ ArticleLayout: Reader, Image: Photo }} />
}
