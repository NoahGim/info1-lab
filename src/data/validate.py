"""Validate bundled trusted reference solutions only. Do not execute student code here."""
import json, pathlib, ast, math
p=pathlib.Path(__file__).parent
load=lambda name:json.loads((p/(name+'.json')).read_text(encoding='utf-8'))
cs=load('curriculum')['chapters']; ps=load('problems')['problems']; es=load('exams')['exams']
ids={x['id'] for x in ps}; assert len(ids)==len(ps)
assert {x['id'] for x in cs}=={x['chapter'] for x in ps}
assert sorted(i for c in cs for i in c['problem_ids'])==sorted(ids)
n=0
for q in ps:
    ns={}; tree=ast.parse(q['solution']); exec(compile(tree,'<trusted reference>','exec'),ns); f=ns[tree.body[0].name]
    for t in q['tests']:
        got=f(*t['args']); exp=t['expected']; ok=(isinstance(got,(float,int)) and math.isclose(got,exp,rel_tol=1e-9,abs_tol=1e-9)) if isinstance(exp,float) else type(got)==type(exp) and got==exp
        assert ok,(q['id'],t,got); n+=1
for e in es:
    assert sum(i['points'] for i in e['items'])==100
    assert len({i['problem_id'] for i in e['items']})==len(e['items'])
    assert all(i['problem_id'] in ids for i in e['items'])
print(f'PASS: {len(cs)} chapters, {len(ps)} problems, {n} reference tests, {len(es)} exams')
