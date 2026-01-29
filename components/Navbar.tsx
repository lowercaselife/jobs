export default function Navbar() {
  return (
    <nav className="h-16 border-b border-border flex items-center px-6 lg:px-10 bg-white justify-between">
      <div className="flex items-center gap-10">
        <div className="font-bold text-lg text-foreground">JobFlow</div>
        <div className="flex gap-6 text-sm font-medium">
          <div className="text-foreground cursor-pointer">Find Jobs</div>
          <div className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
            Companies
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
          Sign In
        </button>
        <button className="h-10 px-4 rounded-md flex items-center justify-center font-medium text-sm bg-primary text-white cursor-pointer hover:bg-primary/90 transition-colors shadow-sm">
          Post a Job
        </button>
        <div className="w-9 h-9 rounded-full overflow-hidden border border-border cursor-pointer">
          <img
            src="https://storage.googleapis.com/banani-avatars/avatar%2Ffemale%2F25-35%2FSouth%20Asian%2F4"
            alt="User"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </nav>
  );
}
