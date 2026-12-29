export default function PageHeader({eyebrow='YOUR PERSONAL GROWTH SPACE',title,subtitle}:{eyebrow?:string;title:string;subtitle:string}) {
 return <div className="pageHeader"><div><small>{eyebrow}</small><h1>{title}</h1><p>{subtitle}</p></div><div className="avatar">E</div></div>;
}