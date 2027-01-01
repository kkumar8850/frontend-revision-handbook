package h;

import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;

/** Runs the cases that check_java.js writes: turns JSON into the parameter types of each method, calls it and compares the results. */
public class Run {
  static String s; static int i;
  static Object json(String t) { s = t; i = 0; return value(); }
  static Object value() {
    char c = s.charAt(i);
    if (c == '[') { List<Object> l = new ArrayList<>(); i++; while (s.charAt(i) != ']') { l.add(value()); if (s.charAt(i) == ',') i++; } i++; return l; }
    if (c == '{') { Map<String, Object> m = new HashMap<>(); i++; while (s.charAt(i) != '}') { String k = (String) value(); i++; m.put(k, value()); if (s.charAt(i) == ',') i++; } i++; return m; }
    if (c == '"') { StringBuilder b = new StringBuilder(); i++; while (s.charAt(i) != '"') { char x = s.charAt(i++); if (x == '\\') { x = s.charAt(i++); if (x == 'u') { x = (char) Integer.parseInt(s.substring(i, i + 4), 16); i += 4; } else if (x == 'n') x = '\n'; } b.append(x); } i++; return b.toString(); }
    int from = i; while (i < s.length() && ",]}".indexOf(s.charAt(i)) < 0) i++; String w = s.substring(from, i);
    return w.equals("null") ? null : w.equals("true") || w.equals("false") ? (Object) w.equals("true") : (Object) Double.valueOf(w);
  }
  static ListNode list(List<?> l) { ListNode h = null; for (int k = l.size() - 1; k >= 0; k--) { ListNode n = new ListNode(((Number) l.get(k)).intValue()); n.next = h; h = n; } return h; }
  static Object to(Object v, Class<?> t, Object kind) {
    if (t == ListNode[].class) return ((List<?>) v).stream().map(x -> list((List<?>) x)).toArray(ListNode[]::new);
    if (t == ListNode.class) {
      if (!"cyc".equals(kind)) return list((List<?>) v);
      List<?> p = (List<?>) v; ListNode h = list((List<?>) p.get(0)); int pos = ((Number) p.get(1)).intValue(); if (pos < 0) return h;
      ListNode at = h, end = h; for (int k = 0; k < pos; k++) at = at.next; while (end.next != null) end = end.next; end.next = at; return h;
    }
    if (t == TreeNode.class) {
      List<?> l = (List<?>) v; if (l.isEmpty() || l.get(0) == null) return null;
      TreeNode r = new TreeNode(((Number) l.get(0)).intValue()); Deque<TreeNode> q = new ArrayDeque<>(List.of(r));
      for (int k = 1; k < l.size();) { TreeNode n = q.poll(); if (l.get(k) != null) q.add(n.left = new TreeNode(((Number) l.get(k)).intValue())); k++; if (k < l.size() && l.get(k) != null) q.add(n.right = new TreeNode(((Number) l.get(k)).intValue())); k++; }
      return r;
    }
    if (t.isArray()) { List<?> l = (List<?>) v; Object a = Array.newInstance(t.getComponentType(), l.size()); for (int k = 0; k < l.size(); k++) Array.set(a, k, to(l.get(k), t.getComponentType(), null)); return a; }
    if (t == int.class) return ((Number) v).intValue();
    if (t == char.class) return ((String) v).charAt(0);
    return v;
  }
  static Object norm(Object v) {
    if (v == null) return null;
    if (v instanceof Number n) return n.doubleValue();
    if (v instanceof ListNode n) { List<Object> o = new ArrayList<>(); for (; n != null; n = n.next) o.add((double) n.val); return o; }
    if (v instanceof TreeNode r) { List<Object> o = new ArrayList<>(); List<TreeNode> q = new ArrayList<>(List.of(r)); for (int k = 0; k < q.size(); k++) { TreeNode n = q.get(k); o.add(n == null ? null : (Object) (double) n.val); if (n != null) { q.add(n.left); q.add(n.right); } } while (o.get(o.size() - 1) == null) o.remove(o.size() - 1); return o; }
    if (v.getClass().isArray()) { List<Object> o = new ArrayList<>(); for (int k = 0; k < Array.getLength(v); k++) o.add(norm(Array.get(v, k))); return o; }
    if (v instanceof List<?> l) { List<Object> o = new ArrayList<>(); for (Object x : l) o.add(norm(x)); return o; }
    return v;
  }
  static Object sorted(Object v, boolean inner) { List<String> o = new ArrayList<>(); for (Object x : (List<?>) v) { if (inner) { List<String> in = new ArrayList<>(); for (Object y : (List<?>) x) in.add(String.valueOf(y)); Collections.sort(in); x = in; } o.add(String.valueOf(x)); } Collections.sort(o); return o; }
  static Method method(Class<?> c, String name, int n) { for (Method m : c.getDeclaredMethods()) if (!Modifier.isPrivate(m.getModifiers()) && !m.isSynthetic() && (name == null || m.getName().equals(name)) && m.getParameterCount() == n) { m.setAccessible(true); return m; } throw new IllegalStateException(c + ": no method " + name + " with " + n + " parameters"); }
  static Object call(Method m, Object on, List<?> args, List<?> kinds) throws Exception { Object[] a = args(m.getParameterTypes(), args, kinds); Object r = m.invoke(on, a); return m.getReturnType() == void.class && a.length > 0 ? a[0] : r; }
  static Object[] args(Class<?>[] t, List<?> args, List<?> kinds) { Object[] a = new Object[t.length]; for (int k = 0; k < t.length; k++) a[k] = to(args.get(k), t[k], kinds != null && k < kinds.size() ? kinds.get(k) : null); return a; }
  public static void main(String[] argv) throws Exception {
    for (String line : Files.readAllLines(Path.of(argv[0]))) {
      String[] f = line.split("\t", 4); List<?> d = (List<?>) json(f[3]);
      try {
        Class<?> c = Class.forName(f[1]); Constructor<?> k = c.getDeclaredConstructors()[0]; k.setAccessible(true);
        if (f[0].equals("class")) {
          Object o = k.newInstance(args(k.getParameterTypes(), (List<?>) d.get(0), null));
          for (Object x : (List<?>) d.get(1)) { List<?> op = (List<?>) x; List<?> a = (List<?>) op.get(1); Method m = method(c, (String) op.get(0), a.size()); Object r = m.invoke(o, args(m.getParameterTypes(), a, null)); if (op.size() > 2 && !Objects.equals(norm(r), norm(op.get(2)))) throw new IllegalStateException(op + " gives " + norm(r)); }
        } else {
          List<?> a = (List<?>) d.get(0); List<?> kinds = (List<?>) ((Map<?, ?>) d.get(2)).get("a"); Object want = norm(d.get(1)), got = norm(call(method(c, null, a.size()), k.newInstance(), a, kinds));
          if (got == null && want instanceof List<?> w && w.isEmpty()) got = want;
          if (!f[0].equals("eq") && !f[0].equals("inplace")) { want = sorted(want, f[0].equals("groups")); got = sorted(got, f[0].equals("groups")); }
          if (!Objects.equals(got, want)) throw new IllegalStateException(a + " gives " + got + ", not " + want);
        }
        System.out.println("ok " + f[2]);
      } catch (Throwable e) { System.out.println(f[2] + ": " + (e instanceof InvocationTargetException x ? x.getCause() : e)); }
    }
  }
}
