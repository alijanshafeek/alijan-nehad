import { useState } from "react";
import { motion } from "framer-motion";
import { useListEmployees, useCreateEmployee, getListEmployeesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, User } from "lucide-react";

interface EmployeeForm { name: string; phone: string; role: string; password: string; }

const roleLabels: Record<string, string> = { admin: "مدير", delivery: "مندوب توصيل", staff: "موظف" };

export default function AdminEmployees() {
  const { data: employees, isLoading } = useListEmployees();
  const createEmployee = useCreateEmployee();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm<EmployeeForm>({ defaultValues: { role: "staff" } });

  const onSubmit = (data: EmployeeForm) => {
    createEmployee.mutate({ data }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey() }); reset(); setShowForm(false); },
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-bold text-primary">إدارة الموظفين</motion.h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> موظف جديد
        </button>
      </div>
      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit(onSubmit)}
          className="bg-card border border-border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[{ name: "name", label: "الاسم" }, { name: "phone", label: "الهاتف" }, { name: "password", label: "كلمة المرور" }].map(f => (
            <div key={f.name}>
              <label className="block text-xs font-medium mb-1">{f.label}</label>
              <input {...register(f.name as any, { required: true })} type={f.name === "password" ? "password" : "text"} className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
          ))}
          <div>
            <label className="block text-xs font-medium mb-1">الدور</label>
            <select {...register("role")} className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:border-primary">
              {Object.entries(roleLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="col-span-full flex gap-3">
            <button type="submit" disabled={createEmployee.isPending} className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">إضافة</button>
            <button type="button" onClick={() => setShowForm(false)} className="border border-border px-6 py-2 rounded-lg text-sm hover:border-primary/50">إلغاء</button>
          </div>
        </motion.form>
      )}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees?.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold">{e.name}</p>
                <p className="text-sm text-muted-foreground" dir="ltr">{e.phone}</p>
                <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary mt-1 inline-block">{roleLabels[e.role] ?? e.role}</span>
              </div>
            </motion.div>
          ))}
          {!employees?.length && (
            <div className="col-span-3 text-center py-12 text-muted-foreground bg-card rounded-xl border border-border">لا يوجد موظفون</div>
          )}
        </div>
      )}
    </div>
  );
}
