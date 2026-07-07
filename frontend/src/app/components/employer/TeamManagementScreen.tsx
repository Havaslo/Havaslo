import { useState } from "react";
import { EmployerPageHeader } from "../shared/EmployerPageHeader";
import { EmployerTabBar } from "../shared/EmployerTabBar";
import { Plus, Trash2 } from "lucide-react";

const initialTeam = [
  {
    id: 1,
    name: "Мария П.",
    role: "Администратор",
    email: "maria@coffeelab.ru",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
  },
  {
    id: 2,
    name: "Игорь С.",
    role: "Менеджер",
    email: "igor@coffeelab.ru",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
  },
];

export function TeamManagementScreen() {
  document.title = "GIGO - Team Management";

  const [teamMembers, setTeamMembers] = useState(initialTeam);

  const addTeamMember = () => {
    setTeamMembers((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: "Новый пользователь",
        role: "Менеджер",
        email: "new@coffeelab.ru",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80",
      },
    ]);
  };

  const updateTeamMember = (id: number, field: "name" | "email" | "role", value: string) => {
    setTeamMembers((prev) => prev.map((member) => (member.id === id ? { ...member, [field]: value } : member)));
  };

  const removeTeamMember = (id: number) => {
    setTeamMembers((prev) => prev.filter((member) => member.id !== id));
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <EmployerPageHeader title="Редактирование команды" subtitle="Добавление, удаление и назначение ролей" />

      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="mb-4">
          <button onClick={addTeamMember} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-primary-foreground">
            <Plus className="h-4 w-4" />
            Добавить пользователя
          </button>
        </div>

        <div className="space-y-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="rounded-3xl border border-[#D1D5DB] bg-white p-5 shadow-none">
              <div className="mb-4 flex items-start gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-full bg-muted">
                  <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1 space-y-3">
                  <input value={member.name} onChange={(e) => updateTeamMember(member.id, "name", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
                  <input value={member.email} onChange={(e) => updateTeamMember(member.id, "email", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none" />
                  <select value={member.role} onChange={(e) => updateTeamMember(member.id, "role", e.target.value)} className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 outline-none">
                    <option>Администратор</option>
                    <option>Менеджер</option>
                  </select>
                </div>
              </div>

              <button onClick={() => removeTeamMember(member.id)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-50 px-4 text-sm text-red-600">
                <Trash2 className="h-4 w-4" />
                Удалить
              </button>
            </div>
          ))}
        </div>
      </div>

      <EmployerTabBar />
    </div>
  );
}