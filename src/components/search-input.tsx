import { Input } from '../ui/input';
export function SearchInput({ value, onChange, placeholder="Search..." }:{
  value: string; onChange: (v: string) => void; placeholder?: string
}) { return <Input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className="w-full" />; }
export default SearchInput;
