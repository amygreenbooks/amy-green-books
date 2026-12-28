export default function SubscribeLink({
  blogTitle,
  href,
}: {
  blogTitle: string;
  href: string;
}) {
  return (
    <p className="tc center ph3 mv4">
      <a
        href={`${href}/subscribe`}
        target="_blank"
        rel="noreferrer"
        className="primary b"
      >
        Subscribe to {blogTitle} on Substack →
      </a>
    </p>
  );
}
