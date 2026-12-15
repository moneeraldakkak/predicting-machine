import httpx
params = dict(speed=1500,load=40,ambient=25,cooling=80)
with httpx.Client(base_url='http://127.0.0.1:3000/api/',timeout=40,trust_env=False) as client:
    for torque in [33,78]:
        reading = dict(air=25,process=36,rpm=1500,torque=torque,wear=12,elapsed=120)
        response = client.post('predict',json=dict(parameters=params,reading=reading))
        print(response.text[:300])
        assert response.json()['prediction']['source']=='ai-model'
    response = client.post('simulate',json=dict(parameters=params,previous=reading))
    print(response.text[:300])
    assert response.json()['prediction']['seconds'] is None
    reading['wear']=101
    assert client.post('predict',json=dict(parameters=params,reading=reading)).status_code==400
